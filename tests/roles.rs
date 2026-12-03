use laravel::testing::prelude::*;
use serde_json::{Value, json};
use spatie_permission::{PermissionRegistrar, Role, Subject};

use app::authorization::GUARD;
use app::models::{Page, PagePermission, User};

async fn seeded(email: &str) -> User {
    User::query()
        .filter(User::email.eq(email))
        .first_or_fail()
        .await
        .unwrap()
}

async fn role(name: &str) -> Role {
    Role::query().filter(Role::name.eq(name)).first_or_fail().await.unwrap()
}

async fn page(path: &str) -> Page {
    Page::query()
        .filter(Page::route_path.eq(path))
        .first_or_fail()
        .await
        .unwrap()
}

async fn listed_roles(app: &Application) -> Vec<Value> {
    app.get("/roles")
        .acting_as(&seeded("admin@example.com").await)
        .await
        .assert_inertia()
        .component("Roles/Index")
        .has("roles")
        .page()
        .props["roles"]
        .as_array()
        .unwrap()
        .clone()
}

#[laravel::test]
async fn guests_are_redirected_and_only_roles_with_page_access_can_open_roles(app: Application) {
    app.get("/roles").await.assert_redirect_to("/login");

    app.get("/roles")
        .acting_as(&seeded("admin@example.com").await)
        .await
        .assert_inertia()
        .component("Roles/Index");

    app.get("/roles")
        .acting_as(&seeded("manager@example.com").await)
        .await
        .assert_status(403);
    app.get("/roles")
        .acting_as(&seeded("viewer@example.com").await)
        .await
        .assert_status(403);
}

#[laravel::test]
async fn messages_are_a_standalone_authenticated_page_not_a_page_permission(app: Application) {
    app.get("/messages").await.assert_redirect_to("/login");

    for email in ["admin@example.com", "manager@example.com", "viewer@example.com"] {
        let page = app
            .get("/messages")
            .acting_as(&seeded(email).await)
            .await
            .assert_inertia()
            .component("Messages/Index")
            .page()
            .clone();

        let nav = page.props["auth"]["nav"].as_array().unwrap();
        assert!(nav.iter().all(|entry| entry["route_path"] != "/messages"));
        assert!(page.props["auth"]["unread_message_count"].is_number());
    }
}

#[laravel::test]
async fn the_role_list_contains_the_seeded_roles_without_ability_catalog_data(app: Application) {
    let rows = listed_roles(&app).await;
    let names: Vec<&str> = rows.iter().map(|row| row["name"].as_str().unwrap()).collect();

    assert_eq!(names, ["admin", "manager", "viewer"]);
    assert!(rows.iter().all(|row| row.get("abilities").is_none()));
}

#[laravel::test]
async fn the_demo_seeder_creates_only_the_three_role_accounts(_app: Application) {
    assert_eq!(User::query().get().await.unwrap().len(), 3);
}

#[laravel::test]
async fn creating_a_role_seeds_denied_page_permissions(app: Application) {
    let admin = seeded("admin@example.com").await;

    app.post("/roles")
        .acting_as(&admin)
        .json(json!({ "name": "support" }))
        .await
        .assert_redirect_to("/roles");

    let support = role("support").await;
    let pages = Page::query().get().await.unwrap();
    let permissions = PagePermission::query()
        .filter(PagePermission::role_id.eq(support.id))
        .get()
        .await
        .unwrap();

    assert_eq!(permissions.len(), pages.len());
    assert!(permissions.iter().all(|permission| {
        !permission.can_read && !permission.can_add && !permission.can_update && !permission.can_remove
    }));

    let user = User::factory().create().await.unwrap();
    let registrar = laravel::resolve::<PermissionRegistrar>().await.unwrap();
    registrar
        .user(Subject::for_model(&user, GUARD))
        .unwrap()
        .assign_role(&support)
        .await
        .unwrap();

    app.get("/users").acting_as(&user).await.assert_status(403);
}

#[laravel::test]
async fn changing_a_role_page_permission_changes_access_on_the_next_request(app: Application) {
    let admin = seeded("admin@example.com").await;
    let viewer = seeded("viewer@example.com").await;
    let viewer_role = role("viewer").await;
    let users_page = page("/users").await;

    app.put("/page-permissions")
        .acting_as(&admin)
        .json(json!({
            "role_id": viewer_role.id,
            "pages": {
                users_page.id.to_string(): {
                    "can_read": false,
                    "can_add": false,
                    "can_update": false,
                    "can_remove": false
                }
            }
        }))
        .await
        .assert_redirect_to("/page-permissions");

    app.get("/users").acting_as(&viewer).await.assert_status(403);

    app.put("/page-permissions")
        .acting_as(&admin)
        .json(json!({
            "role_id": viewer_role.id,
            "pages": {
                users_page.id.to_string(): {
                    "can_read": true,
                    "can_add": false,
                    "can_update": false,
                    "can_remove": false
                }
            }
        }))
        .await
        .assert_redirect_to("/page-permissions");

    app.get("/users")
        .acting_as(&viewer)
        .await
        .assert_inertia()
        .component("Users/Index");
}

#[laravel::test]
async fn renaming_a_role_keeps_its_members_and_page_permissions(app: Application) {
    let admin = seeded("admin@example.com").await;
    let manager = seeded("manager@example.com").await;
    let manager_role = role("manager").await;
    let users_page = page("/users").await;
    let original = PagePermission::query()
        .filter(PagePermission::role_id.eq(manager_role.id))
        .filter(PagePermission::page_id.eq(users_page.id))
        .first_or_fail()
        .await
        .unwrap();

    app.put(format!("/roles/{}", manager_role.id))
        .acting_as(&admin)
        .json(json!({ "name": "editor" }))
        .await
        .assert_redirect_to("/roles");

    let renamed = role("editor").await;
    let member_roles = laravel::resolve::<PermissionRegistrar>()
        .await
        .unwrap()
        .for_model(&manager)
        .unwrap()
        .get_role_names()
        .await
        .unwrap();
    assert_eq!(member_roles, ["editor"]);

    let retained = PagePermission::query()
        .filter(PagePermission::role_id.eq(renamed.id))
        .filter(PagePermission::page_id.eq(users_page.id))
        .first_or_fail()
        .await
        .unwrap();
    assert_eq!(retained.can_read, original.can_read);
    assert_eq!(retained.can_add, original.can_add);
    assert_eq!(retained.can_update, original.can_update);
    assert_eq!(retained.can_remove, original.can_remove);
}

#[laravel::test]
async fn deleting_a_role_removes_its_assignment_and_page_permissions(app: Application) {
    let admin = seeded("admin@example.com").await;
    let registrar = laravel::resolve::<PermissionRegistrar>().await.unwrap();
    let support = registrar.create_role("support", GUARD, None).await.unwrap();
    app::authorization::seed_permissions_for_role(support.id).await.unwrap();

    let holder = User::factory().create().await.unwrap();
    registrar
        .user(Subject::for_model(&holder, GUARD))
        .unwrap()
        .assign_role(&support)
        .await
        .unwrap();

    app.delete(format!("/roles/{}", support.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/roles");

    assert!(
        Role::query()
            .filter(Role::id.eq(support.id))
            .first()
            .await
            .unwrap()
            .is_none()
    );
    assert!(
        PagePermission::query()
            .filter(PagePermission::role_id.eq(support.id))
            .get()
            .await
            .unwrap()
            .is_empty()
    );
    assert!(
        registrar
            .for_model(&holder)
            .unwrap()
            .get_role_names()
            .await
            .unwrap()
            .is_empty()
    );
}

#[laravel::test]
async fn role_names_are_required_and_unique(app: Application) {
    let admin = seeded("admin@example.com").await;

    app.post("/roles")
        .acting_as(&admin)
        .from("/roles/create")
        .form([("name", "")])
        .await
        .assert_redirect_back_with_errors(&["name"]);
    app.post("/roles")
        .acting_as(&admin)
        .from("/roles/create")
        .form([("name", "viewer")])
        .await
        .assert_redirect_back_with_errors(&["name"]);

    assert_eq!(listed_roles(&app).await.len(), 3);
}
