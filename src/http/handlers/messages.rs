use laravel::auth::Authenticated;
use laravel::broadcast::{self, Broadcast, Channel};
use laravel::event::Event;
use laravel::http::{Json, Request};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::routing::Params;
use serde::Serialize;
use serde_json::{Value, json};

use crate::models::{DeleteMessage, Message, MessageDeletion, SendMessage, User};

#[derive(Serialize)]
struct RecentUser {
    user: User,
    unread_count: usize,
    last_message: Option<Message>,
}

pub async fn index(Authenticated(actor): Authenticated<User>) -> laravel::Result<Page> {
    let (recent_users, all_users) = sidebar(actor.id).await?;
    Ok(inertia::render("Messages/Index", props! { recent_users, all_users }))
}

pub async fn show(Authenticated(actor): Authenticated<User>, user: User) -> laravel::Result<Page> {
    set_read(user.id, actor.id).await?;
    let messages = conversation(actor.id, user.id).await?;
    let (recent_users, all_users) = sidebar(actor.id).await?;
    Ok(inertia::render(
        "Messages/Show",
        props! { contact => user, messages, recent_users, all_users },
    ))
}

pub async fn send(
    Authenticated(actor): Authenticated<User>,
    user: User,
    request: Request,
) -> laravel::Result<Json<Value>> {
    let input: SendMessage = request.validate().await?;
    let text = input.message.filter(|value| !value.trim().is_empty());
    let mut attachment = None;
    let mut attachment_type = None;
    let mut original_name = None;

    if let Some(file) = input.attachment {
        if file.size() > 8 * 1024 * 1024 {
            return Err(laravel::abort_with(422, "Attachment must be 8 MB or smaller."));
        }
        let mime = file.content_type().unwrap_or_default();
        let allowed = mime.starts_with("image/")
            || matches!(
                mime,
                "application/pdf"
                    | "application/msword"
                    | "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    | "application/vnd.ms-excel"
                    | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    | "application/zip"
            );
        if !allowed {
            return Err(laravel::abort_with(422, "This attachment type is not supported."));
        }
        attachment_type = Some(if mime.starts_with("image/") {
            "image".to_string()
        } else {
            "document".to_string()
        });
        original_name = Some(file.client_name().to_string());
        attachment = Some(file.store("messages").disk("public").await?);
    }
    if text.is_none() && attachment.is_none() {
        return Err(laravel::abort_with(422, "Enter a message or attach a file."));
    }
    if let Some(parent_id) = input.parent_id {
        let parent = Message::query().find(parent_id).await?;
        if !parent.is_some_and(|m| {
            (m.sender_id == actor.id && m.receiver_id == user.id)
                || (m.sender_id == user.id && m.receiver_id == actor.id)
        }) {
            return Err(laravel::abort_with(422, "Reply target is not in this conversation."));
        }
    }
    let message = create!(Message {
        sender_id: actor.id,
        receiver_id: user.id,
        parent_id: input.parent_id,
        message: text,
        attachment,
        attachment_type,
        original_name,
        is_read: false,
    })
    .await?;
    broadcast::event(MessageSent {
        message: message.clone(),
    })
    .await?;
    Ok(Json(json!({"status":"success", "message":message})))
}

pub async fn mark_read(Authenticated(actor): Authenticated<User>, user: User) -> laravel::Result<Json<Value>> {
    set_read(user.id, actor.id).await?;
    Ok(Json(json!({"status":"success"})))
}

async fn set_read(sender: i64, receiver: i64) -> laravel::Result<()> {
    for mut message in Message::query()
        .filter(Message::sender_id.eq(sender))
        .filter(Message::receiver_id.eq(receiver))
        .filter(Message::is_read.eq(false))
        .get()
        .await?
    {
        message.update().is_read(true).await?;
    }
    Ok(())
}

pub async fn destroy(
    Authenticated(actor): Authenticated<User>,
    message: Message,
    request: Request,
) -> laravel::Result<Json<Value>> {
    let input: DeleteMessage = request.validate().await?;
    if message.sender_id != actor.id && message.receiver_id != actor.id {
        return Err(laravel::abort_with(403, "Unauthorized"));
    }
    let message_id = message.id;
    if input.mode == "everyone" {
        if message.sender_id != actor.id {
            return Err(laravel::abort_with(
                403,
                "Only the sender can remove this message for everyone.",
            ));
        }
        let mut message = message;
        message.update().deleted_at(Some(laravel::now())).await?;
        broadcast::event(MessageDeleted {
            message_id: message.id,
            sender_id: message.sender_id,
            receiver_id: message.receiver_id,
        })
        .await?;
    } else {
        create!(MessageDeletion {
            message_id: message.id,
            user_id: actor.id
        })
        .await?;
    }
    Ok(Json(
        json!({"status":"success", "mode":input.mode, "message_id":message_id}),
    ))
}

pub async fn attachment(
    Authenticated(actor): Authenticated<User>,
    Params(message_id): Params<i64>,
) -> laravel::Result<laravel::storage::FileResponse> {
    let message = Message::query()
        .find(message_id)
        .await?
        .ok_or_else(|| laravel::abort(404))?;
    if message.sender_id != actor.id && message.receiver_id != actor.id {
        return Err(laravel::abort(403));
    }
    let path = message.attachment.as_deref().ok_or_else(|| laravel::abort(404))?;
    let disk = laravel::storage::disk("public")?;
    Ok(disk.download(path)?)
}

pub async fn destroy_conversation(Authenticated(actor): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    let messages = conversation(actor.id, user.id).await?;
    for message in messages {
        if !MessageDeletion::query()
            .filter(MessageDeletion::message_id.eq(message.id))
            .filter(MessageDeletion::user_id.eq(actor.id))
            .exists()
            .await?
        {
            create!(MessageDeletion {
                message_id: message.id,
                user_id: actor.id
            })
            .await?;
        }
    }
    Ok(redirect!(index).with("status", "Conversation deleted."))
}

async fn conversation(a: i64, b: i64) -> laravel::Result<Vec<Message>> {
    let messages = Message::query().order_by(Message::created_at.asc()).get().await?;
    let mut result = Vec::new();
    for message in messages.into_iter().filter(|m| {
        ((m.sender_id == a && m.receiver_id == b) || (m.sender_id == b && m.receiver_id == a)) && m.deleted_at.is_none()
    }) {
        if !MessageDeletion::query()
            .filter(MessageDeletion::message_id.eq(message.id))
            .filter(MessageDeletion::user_id.eq(a))
            .exists()
            .await?
        {
            result.push(message);
        }
    }
    Ok(result)
}

async fn sidebar(auth_id: i64) -> laravel::Result<(Vec<RecentUser>, Vec<User>)> {
    let users = User::query().order_by(User::name.asc()).get().await?;
    let mut recent = Vec::new();
    for user in &users {
        let messages = Message::query().order_by(Message::created_at.desc()).get().await?;
        let thread: Vec<_> = messages
            .into_iter()
            .filter(|m| {
                ((m.sender_id == auth_id && m.receiver_id == user.id)
                    || (m.sender_id == user.id && m.receiver_id == auth_id))
                    && m.deleted_at.is_none()
            })
            .collect();
        if !thread.is_empty() {
            let unread_count = thread.iter().filter(|m| m.receiver_id == auth_id && !m.is_read).count();
            recent.push(RecentUser {
                user: user.clone(),
                unread_count,
                last_message: thread.first().cloned(),
            });
        }
    }
    let all_users = users.into_iter().filter(|u| u.id != auth_id).collect();
    Ok((recent, all_users))
}

#[derive(Event)]
#[event(broadcast)]
pub struct MessageSent {
    pub message: Message,
}
impl Broadcast for MessageSent {
    fn broadcast_on(&self) -> laravel::Result<Vec<Channel>> {
        Ok(vec![
            Channel::private(format!("chat.{}", self.message.receiver_id))?,
            Channel::private(format!("chat.{}", self.message.sender_id))?,
        ])
    }
}

#[derive(Event)]
#[event(broadcast)]
pub struct MessageDeleted {
    pub message_id: i64,
    pub sender_id: i64,
    pub receiver_id: i64,
}
impl Broadcast for MessageDeleted {
    fn broadcast_on(&self) -> laravel::Result<Vec<Channel>> {
        Ok(vec![
            Channel::private(format!("chat.{}", self.receiver_id))?,
            Channel::private(format!("chat.{}", self.sender_id))?,
        ])
    }
}
