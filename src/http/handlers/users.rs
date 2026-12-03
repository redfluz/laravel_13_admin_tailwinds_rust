use laravel::auth::Authenticated;
use laravel::http::Response;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};
use spatie_pdf::{Format, PdfFactory, Unit};
use spatie_permission::PermissionRegistrar;

use crate::audit;
use crate::authorization::{GUARD, all_roles};
use crate::http::requests::users::{StoreUser, UpdateUser};
use crate::models::User;

pub async fn index() -> laravel::Result<Page> {
    let users = User::query().order_by(User::created_at.desc()).get().await?;

    Ok(inertia::render("Users/Index", props! { users }))
}

pub async fn create() -> laravel::Result<Page> {
    let roles: Vec<String> = all_roles().await?.into_iter().map(|r| r.name).collect();

    Ok(inertia::render("Users/Create", props! { roles }))
}

pub async fn store(
    Authenticated(actor): Authenticated<User>,
    Valid(input): Valid<StoreUser>,
) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: input.name,
        email: input.email,
        password: input.password,
        email_verified_at: Some(laravel::now()),
    })
    .await?;

    if let Some(role_name) = &input.role {
        if !role_name.is_empty() {
            let registrar = laravel::resolve::<PermissionRegistrar>().await?;
            if let Ok(role) = registrar.find_role(role_name.as_str(), GUARD, None).await {
                registrar.for_model(&user)?.assign_role(&role).await?;
            }
        }
    }

    audit::created(&actor, &user).await?;

    Ok(redirect!(index))
}

pub async fn edit(user: User) -> laravel::Result<Page> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let roles: Vec<String> = all_roles().await?.into_iter().map(|r| r.name).collect();
    let current_role = registrar.for_model(&user)?.get_role_names().await?.into_iter().next();

    Ok(inertia::render("Users/Edit", props! { user, roles, current_role }))
}

pub async fn update(
    Authenticated(actor): Authenticated<User>,
    mut user: User,
    Valid(input): Valid<UpdateUser>,
) -> laravel::Result<Redirect> {
    let (previous_name, previous_email) = (user.name.clone(), user.email.clone());
    let password_changed = input.password.present().is_some();
    let mut update_builder = user.update().fill(&input);

    if let Some(Some(password)) = input.password.present() {
        update_builder = update_builder.password(password);
    }

    update_builder.await?;

    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    match input.role.as_deref() {
        Some(role_name) if !role_name.is_empty() => {
            registrar.for_model(&user)?.sync_roles([role_name]).await?;
        }
        _ => {
            registrar.for_model(&user)?.sync_roles(Vec::<&str>::new()).await?;
        }
    }

    let mut changes: Vec<(&str, Value, Value)> = Vec::new();

    if user.name != previous_name {
        changes.push(("name", json!(previous_name), json!(user.name.clone())));
    }

    if user.email != previous_email {
        changes.push(("email", json!(previous_email), json!(user.email.clone())));
    }

    if password_changed {
        changes.push(("password", json!("••••••••"), json!("••••••••")));
    }

    audit::updated(&actor, &user, &changes).await?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(actor): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    audit::deleted(&actor, &user).await?;
    user.delete().await?;

    Ok(redirect!(index))
}

pub async fn export(Authenticated(actor): Authenticated<User>) -> laravel::Result<Response> {
    let generated_at = laravel::now().to_string();
    let users = User::query().order_by(User::name.asc()).get().await?;
    let total = users.len();
    let rows: Vec<Value> = users
        .iter()
        .map(|user| {
            json!({
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "created_at": user.created_at.to_string(),
            })
        })
        .collect();

    audit::exported(&actor, total).await?;

    let pdf = laravel::resolve::<PdfFactory>().await?;

    Ok(pdf
        .view(
            "pdfs.users",
            json!({ "users": rows, "total": total, "generated_at": generated_at }),
        )
        .name("users")
        .format(Format::A4)
        .margins(18.0, 14.0, 18.0, 14.0, Unit::Millimeter)
        .download()
        .to_response()
        .await?)
}
