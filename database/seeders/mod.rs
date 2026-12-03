use laravel::db::seeder;
use laravel::model::create;
use spatie_permission::{PermissionRegistrar, Subject};

use crate::authorization::{GUARD, seed_permissions_for_page, seed_permissions_for_role};
use crate::models::{Page, User};

const SEED_PAGES: &[(&str, &str, &str, i64)] = &[
    ("Users", "/users", "layout-list", 10),
    ("Roles", "/roles", "shield-check", 20),
    ("Pages", "/pages", "book-open", 30),
    ("Page Permissions", "/page-permissions", "sliders-horizontal", 40),
    ("Activity", "/activity", "activity", 50),
];

const SEED_ROLES: &[&str] = &["admin", "manager", "viewer"];

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;

    if let Some(messages_page) = Page::query().filter(Page::route_path.eq("/messages")).first().await? {
        messages_page.delete().await?;
    }

    for role_name in SEED_ROLES {
        registrar.find_or_create_role(role_name, GUARD, None).await?;
    }

    for (name, route_path, icon, order) in SEED_PAGES {
        let page = match Page::query().filter(Page::route_path.eq(*route_path)).first().await? {
            Some(p) => p,
            None => {
                create!(Page {
                    name: name.to_string(),
                    route_path: route_path.to_string(),
                    icon: icon.to_string(),
                    order: *order,
                })
                .await?
            }
        };

        seed_permissions_for_page(&page).await?;
    }

    for role_name in SEED_ROLES {
        let role = registrar.find_role(*role_name, GUARD, None).await?;
        seed_permissions_for_role(role.id).await?;
    }

    grant_full_access_to_admin(&registrar).await?;

    for (name, email, role_name) in [
        ("Site Administrator", "admin@example.com", "admin"),
        ("Content Manager", "manager@example.com", "manager"),
        ("Read Only", "viewer@example.com", "viewer"),
    ] {
        let user = account(name, email).await?;
        let role = registrar.find_role(role_name, GUARD, None).await?;

        registrar
            .user(Subject::for_model(&user, GUARD))?
            .assign_role(&role)
            .await?;
    }

    Ok(())
}

async fn account(name: &str, email: &str) -> laravel::Result<User> {
    if let Some(existing) = User::query().filter(User::email.eq(email)).first().await? {
        return Ok(existing);
    }

    create!(User::factory() {
        name: name.to_string(),
        email: email.to_string(),
        password: "password".to_string(),
    })
    .await
}

async fn grant_full_access_to_admin(registrar: &PermissionRegistrar) -> laravel::Result<()> {
    use crate::models::PagePermission;

    let admin = registrar.find_role("admin", GUARD, None).await?;

    let perms = PagePermission::query()
        .filter(PagePermission::role_id.eq(admin.id))
        .get()
        .await?;

    for mut perm in perms {
        perm.update()
            .can_read(true)
            .can_add(true)
            .can_update(true)
            .can_remove(true)
            .await?;
    }

    Ok(())
}
