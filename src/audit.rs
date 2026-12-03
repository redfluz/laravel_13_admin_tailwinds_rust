use serde_json::{Value, json};
use spatie_activitylog::{ActivityLog, Attributes};

use crate::models::User;

pub const SECURITY: &str = "security";

fn attribute_changes(changes: &[(&str, Value, Value)]) -> Attributes {
    let mut attributes = Attributes::new();

    for (name, old, new) in changes {
        attributes.insert((*name).to_string(), json!({ "old": old, "new": new }));
    }

    attributes
}

pub async fn created(actor: &User, subject: &User) -> laravel::Result<()> {
    record(actor, subject, "created", &[]).await
}

pub async fn updated(actor: &User, subject: &User, changes: &[(&str, Value, Value)]) -> laravel::Result<()> {
    record(actor, subject, "updated", changes).await
}

pub async fn deleted(actor: &User, subject: &User) -> laravel::Result<()> {
    record(actor, subject, "deleted", &[]).await
}

async fn record(actor: &User, subject: &User, event: &str, changes: &[(&str, Value, Value)]) -> laravel::Result<()> {
    let logger = laravel::resolve::<ActivityLog>().await?;

    logger
        .activity()
        .caused_by_model(actor)?
        .performed_on_model(subject)?
        .event(event)
        .with_changes(attribute_changes(changes))
        .with_property("email", subject.email.clone())
        .log(format!("{} user #{}", title_case(event), subject.id))
        .await?;

    Ok(())
}

pub async fn exported(actor: &User, total: usize) -> laravel::Result<()> {
    let logger = laravel::resolve::<ActivityLog>().await?;

    logger
        .activity()
        .caused_by_model(actor)?
        .event("exported")
        .with_property("total", total)
        .log(format!(
            "{} the user list to PDF ({total} rows)",
            title_case("exported")
        ))
        .await?;

    Ok(())
}

pub async fn signed_in(user: &User, remember: bool) -> laravel::Result<()> {
    security(
        user,
        "login",
        format!("{} signed in", user.name),
        json!({ "remember": remember }),
    )
    .await
}

pub async fn signed_out(user: &User) -> laravel::Result<()> {
    security(user, "logout", format!("{} signed out", user.name), json!({})).await
}

pub async fn failed_login(email: &str) -> laravel::Result<()> {
    let logger = laravel::resolve::<ActivityLog>().await?;

    logger
        .activity()
        .caused_by_anonymous()
        .in_log(SECURITY)
        .event("failed")
        .with_property("email", email.to_owned())
        .log(format!("Failed sign-in attempt for {email}"))
        .await?;

    Ok(())
}

pub async fn roles_updated(actor: &User, changes: &Value) -> laravel::Result<()> {
    grant(
        actor,
        "permissions",
        json!({ "changes": changes }),
        "Changed role permissions",
    )
    .await
}

pub async fn role_created(actor: &User, name: &str, abilities: &[String]) -> laravel::Result<()> {
    grant(
        actor,
        "created",
        json!({ "role": name, "abilities": abilities }),
        format!("Created the {name} role"),
    )
    .await
}

pub async fn role_deleted(actor: &User, name: &str, abilities: &[String]) -> laravel::Result<()> {
    grant(
        actor,
        "deleted",
        json!({ "role": name, "abilities": abilities }),
        format!("Deleted the {name} role"),
    )
    .await
}

async fn grant(actor: &User, event: &str, properties: Value, description: impl AsRef<str>) -> laravel::Result<()> {
    let logger = laravel::resolve::<ActivityLog>().await?;
    let mut activity = logger.activity().caused_by_model(actor)?.in_log(SECURITY).event(event);

    if let Value::Object(fields) = properties {
        for (name, value) in fields {
            activity = activity.with_property(name, value);
        }
    }

    activity.log(description).await?;

    Ok(())
}

async fn security(user: &User, event: &str, description: String, extra: Value) -> laravel::Result<()> {
    let logger = laravel::resolve::<ActivityLog>().await?;
    let mut activity = logger
        .activity()
        .caused_by_model(user)?
        .in_log(SECURITY)
        .event(event)
        .with_property("email", user.email.clone());

    if let Value::Object(fields) = extra {
        for (name, value) in fields {
            activity = activity.with_property(name, value);
        }
    }

    activity.log(description).await?;

    Ok(())
}

fn title_case(event: &str) -> String {
    let mut chars = event.chars();

    match chars.next() {
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
        None => String::new(),
    }
}
