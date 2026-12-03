use laravel::auth::Auth;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::ValidRequest;

use crate::audit;
use crate::http::handlers::home;
use crate::http::requests::auth::Login;
use crate::models::User;

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Auth/Login", props! {})
}

pub async fn login(auth: Auth<User>, form: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let email = form.email.to_lowercase();
    let key = format!("login:{email}|{}", form.request().ip());
    let limit = Limit::per_minute(5);

    rate_limit::check(&key, limit).await??;

    let user = match auth.attempt(&email, &form.password).remember(form.remember).await {
        Ok(user) => user,
        Err(error) => {
            rate_limit::hit(&key, limit).await?;
            audit::failed_login(&email).await?;

            return Err(error);
        }
    };

    rate_limit::clear(&key).await?;
    audit::signed_in(&user, form.remember).await?;

    Ok(Redirect::intended(home::index, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    if let Some(user) = auth.user().await? {
        audit::signed_out(&user).await?;
    }

    auth.logout().await?;

    inertia.clear_history();

    Ok(Redirect::to("/login"))
}
