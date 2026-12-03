use serde_json::{Value, json};
use spatie_permission::{Permission, PermissionRegistrar, Role};

use crate::models::{Message, Page, PagePermission, User};

pub const GUARD: &str = "web";

pub async fn abilities_for(user: &User) -> laravel::Result<Vec<String>> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    Ok(registrar
        .for_model(user)?
        .get_all_permissions()
        .await?
        .into_iter()
        .map(|permission| permission.name)
        .collect())
}

pub async fn roles_for(user: &User) -> laravel::Result<Vec<String>> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    registrar.for_model(user)?.get_role_names().await
}

pub async fn unread_message_count(user: &User) -> laravel::Result<usize> {
    Ok(Message::query()
        .filter(Message::receiver_id.eq(user.id))
        .filter(Message::is_read.eq(false))
        .get()
        .await?
        .iter()
        .filter(|message| message.deleted_at.is_none())
        .count())
}

pub async fn all_roles() -> laravel::Result<Vec<Role>> {
    Role::query()
        .filter(Role::guard_name.eq(GUARD))
        .order_by(Role::name.asc())
        .get()
        .await
}

#[allow(dead_code)]
pub async fn all_abilities() -> laravel::Result<Vec<Permission>> {
    Permission::query()
        .filter(Permission::guard_name.eq(GUARD))
        .order_by(Permission::name.asc())
        .get()
        .await
}

pub async fn seed_permissions_for_page(page: &Page) -> laravel::Result<()> {
    use crate::models::PagePermission;
    use laravel::model::create;

    for role in all_roles().await? {
        let exists = PagePermission::query()
            .filter(PagePermission::role_id.eq(role.id) & PagePermission::page_id.eq(page.id))
            .first()
            .await?
            .is_some();

        if !exists {
            create!(PagePermission {
                role_id: role.id,
                page_id: page.id,
                can_read: false,
                can_add: false,
                can_update: false,
                can_remove: false,
            })
            .await?;
        }
    }

    Ok(())
}

pub async fn seed_permissions_for_role(role_id: i64) -> laravel::Result<()> {
    use crate::models::PagePermission;
    use laravel::model::create;

    for page in Page::query().get().await? {
        let exists = PagePermission::query()
            .filter(PagePermission::role_id.eq(role_id) & PagePermission::page_id.eq(page.id))
            .first()
            .await?
            .is_some();

        if !exists {
            create!(PagePermission {
                role_id: role_id,
                page_id: page.id,
                can_read: false,
                can_add: false,
                can_update: false,
                can_remove: false,
            })
            .await?;
        }
    }

    Ok(())
}
pub async fn pages_for(user: &User) -> laravel::Result<Vec<Value>> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let role_names = registrar.for_model(user)?.get_role_names().await?;

    let role_name = match role_names.first() {
        Some(name) => name.clone(),
        None => return Ok(Vec::new()),
    };

    let role = match registrar.find_role(role_name.as_str(), GUARD, None).await.ok() {
        Some(r) => r,
        None => return Ok(Vec::new()),
    };

    let perms = PagePermission::query()
        .filter(PagePermission::role_id.eq(role.id) & PagePermission::can_read.eq(true))
        .get()
        .await?;

    let page_ids: Vec<i64> = perms.iter().map(|p| p.page_id).collect();

    let mut pages = Page::query()
        .filter(Page::id.is_in(page_ids))
        .order_by(Page::order.asc())
        .get()
        .await?;

    pages.sort_by_key(|p| p.order);

    Ok(pages
        .into_iter()
        .map(|page| {
            let perm = perms.iter().find(|p| p.page_id == page.id);
            json!({
                "name": page.name,
                "route_path": page.route_path,
                "icon": page.icon,
                "can_add":    perm.map(|p| p.can_add).unwrap_or(false),
                "can_update": perm.map(|p| p.can_update).unwrap_or(false),
                "can_remove": perm.map(|p| p.can_remove).unwrap_or(false),
            })
        })
        .collect())
}
