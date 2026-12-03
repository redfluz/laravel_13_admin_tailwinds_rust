use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::{Value, json};
use spatie_permission::{PermissionRegistrar, Role};

use crate::audit;
use crate::authorization::{GUARD, all_roles, roles_for, seed_permissions_for_role};
use crate::http::requests::roles::{StoreRole, UpdateRole};
use crate::models::User;

fn row(role: &Role) -> Value {
    json!({
        "id": role.id,
        "name": role.name,
    })
}

pub async fn index() -> laravel::Result<Page> {
    let rows: Vec<Value> = all_roles().await?.iter().map(row).collect();
    Ok(inertia::render("Roles/Index", props! { roles => rows }))
}

pub async fn create() -> Page {
    inertia::render("Roles/Create", props! {})
}

pub async fn store(
    Authenticated(actor): Authenticated<User>,
    Valid(input): Valid<StoreRole>,
) -> laravel::Result<Redirect> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role = registrar.create_role(&input.name, GUARD, None).await?;

    seed_permissions_for_role(role.id).await?;

    audit::role_created(&actor, &role.name, &[]).await?;

    Ok(redirect!(index).with("status", format!("Added the {} role.", role.name)))
}

pub async fn edit(Authenticated(actor): Authenticated<User>, role: Role) -> laravel::Result<Page> {
    let held = roles_for(&actor).await?;

    Ok(inertia::render(
        "Roles/Edit",
        props! {
            role => row(&role),
            locked => held.contains(&role.name),
        },
    ))
}

pub async fn update(
    Authenticated(actor): Authenticated<User>,
    role: Role,
    Valid(input): Valid<UpdateRole>,
) -> laravel::Result<Redirect> {
    let renamed = role.name != input.name;
    if renamed {
        let mut renamed_role = role.clone();
        renamed_role.update().name(input.name.clone()).await?;
    }

    audit::roles_updated(
        &actor,
        &json!([{
            "role": input.name,
            "renamed_from": renamed.then_some(role.name.clone()),
        }]),
    )
    .await?;

    Ok(redirect!(index).with("status", format!("Saved {}", input.name)))
}

pub async fn destroy(Authenticated(actor): Authenticated<User>, role: Role) -> laravel::Result<Redirect> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    audit::role_deleted(&actor, &role.name, &[]).await?;
    registrar.delete_role(&role).await?;

    Ok(redirect!(index).with("status", format!("Deleted the {} role", role.name)))
}
