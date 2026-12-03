use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::authorization;
use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;

        let (abilities, roles, nav, unread_message_count) = match user.as_ref() {
            Some(user) => (
                authorization::abilities_for(user).await?,
                authorization::roles_for(user).await?,
                authorization::pages_for(user).await?,
                authorization::unread_message_count(user).await?,
            ),
            None => (Vec::new(), Vec::new(), Vec::new(), 0),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            error => request.session().ok().and_then(|session| session.get::<String>("error")),
            auth => props! {
                user => user.map(|user| json!({ "id": user.id, "name": user.name, "email": user.email })),
                abilities => abilities,
                roles => roles,


                nav => nav,
                unread_message_count => unread_message_count,
            },
        })
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
