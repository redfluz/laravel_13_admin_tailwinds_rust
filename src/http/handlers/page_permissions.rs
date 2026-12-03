use laravel::auth::Authenticated;
use laravel::inertia::{self, Page as InertiaPage, props};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::json;
use spatie_permission::PermissionRegistrar;

use crate::authorization::{GUARD, all_roles};
use crate::http::requests::page_permissions::SyncPagePermissions;
use crate::models::{Page, PagePermission, User};

pub async fn index() -> laravel::Result<InertiaPage> {
    let roles = all_roles().await?;
    let pages = Page::query().order_by(Page::order.asc()).get().await?;

    let all_perms = PagePermission::query().get().await?;

    let grid: Vec<serde_json::Value> = roles
        .iter()
        .map(|role| {
            let role_perms: Vec<serde_json::Value> = pages
                .iter()
                .map(|page| {
                    let perm = all_perms.iter().find(|p| p.role_id == role.id && p.page_id == page.id);
                    json!({
                        "page_id": page.id,
                        "page_name": page.name,
                        "can_read":   perm.map(|p| p.can_read).unwrap_or(false),
                        "can_add":    perm.map(|p| p.can_add).unwrap_or(false),
                        "can_update": perm.map(|p| p.can_update).unwrap_or(false),
                        "can_remove": perm.map(|p| p.can_remove).unwrap_or(false),
                    })
                })
                .collect();
            json!({
                "role_id": role.id,
                "role_name": role.name,
                "pages": role_perms,
            })
        })
        .collect();

    Ok(inertia::render("PagePermissions/Index", props! { grid, pages }))
}

pub async fn update(
    _actor: Authenticated<User>,
    Valid(input): Valid<SyncPagePermissions>,
) -> laravel::Result<Redirect> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    registrar.find_role(input.role_id, GUARD, None).await?;

    for (page_id, actions) in &input.pages {
        let existing = PagePermission::query()
            .filter(PagePermission::role_id.eq(input.role_id) & PagePermission::page_id.eq(*page_id))
            .first()
            .await?;

        match existing {
            Some(mut perm) => {
                perm.update()
                    .can_read(actions.can_read)
                    .can_add(actions.can_add)
                    .can_update(actions.can_update)
                    .can_remove(actions.can_remove)
                    .await?;
            }
            None => {
                create!(PagePermission {
                    role_id: input.role_id,
                    page_id: *page_id,
                    can_read: actions.can_read,
                    can_add: actions.can_add,
                    can_update: actions.can_update,
                    can_remove: actions.can_remove,
                })
                .await?;
            }
        }
    }

    Ok(redirect!(index).with("status", "Permissions saved."))
}
