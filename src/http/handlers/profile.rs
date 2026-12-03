use laravel::auth::{Auth, Authenticated};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::audit;
use crate::http::requests::profile::{UpdateEmail, UpdatePassword};
use crate::models::User;

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render(
        "Profile/Edit",
        props! { user => json!({ "name": user.name, "email": user.email }) },
    )
}

pub async fn update_email(
    Authenticated(mut actor): Authenticated<User>,
    Valid(input): Valid<UpdateEmail>,
) -> laravel::Result<Redirect> {
    let previous_email = actor.email.clone();
    actor.update().email(input.email.clone()).await?;

    let changes = if previous_email != actor.email {
        vec![("email", json!(previous_email), json!(actor.email.clone()))]
    } else {
        Vec::<(&str, Value, Value)>::new()
    };
    audit::updated(&actor, &actor, &changes).await?;

    Ok(Redirect::to("/profile").with("status", "Email address updated."))
}

pub async fn update_password(
    auth: Auth<User>,
    Authenticated(actor): Authenticated<User>,
    Valid(input): Valid<UpdatePassword>,
) -> laravel::Result<Redirect> {
    auth.update_password(&input.password).await?;
    audit::updated(&actor, &actor, &[("password", json!("••••••••"), json!("••••••••"))]).await?;

    Ok(Redirect::to("/profile").with("status", "Password updated."))
}
