use laravel::testing::prelude::*;
use serde_json::json;

use app::models::{Page, User};

async fn seeded(email: &str) -> User {
    User::query()
        .filter(User::email.eq(email))
        .first_or_fail()
        .await
        .unwrap()
}

#[laravel::test]
async fn page_access_follows_the_role_page_permissions(app: Application) {
    let admin = seeded("admin@example.com").await;
    let viewer = seeded("viewer@example.com").await;

    app.get("/users").acting_as(&admin).await.assert_successful();
    app.get("/users").acting_as(&viewer).await.assert_status(403);

    let viewer_role = spatie_permission::Role::query()
        .filter(spatie_permission::Role::name.eq("viewer"))
        .first_or_fail()
        .await
        .unwrap();
    let users_page = Page::query()
        .filter(Page::route_path.eq("/users"))
        .first_or_fail()
        .await
        .unwrap();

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
    app.get("/users/create").acting_as(&viewer).await.assert_status(403);
    app.get("/activity").acting_as(&viewer).await.assert_status(403);

    app.post("/users")
        .acting_as(&viewer)
        .form([
            ("name", "Nobody"),
            ("email", "nobody@example.com"),
            ("password", "secret-password"),
        ])
        .await
        .assert_status(403);

    assert!(
        User::query()
            .filter(User::email.eq("nobody@example.com"))
            .first()
            .await
            .unwrap()
            .is_none()
    );
}

#[laravel::test]
async fn a_manager_without_page_permissions_cannot_open_protected_pages(app: Application) {
    let manager = seeded("manager@example.com").await;
    let target = seeded("viewer@example.com").await;

    app.get("/users").acting_as(&manager).await.assert_status(403);

    app.get("/activity").acting_as(&manager).await.assert_status(403);

    app.delete(format!("/users/{target_id}", target_id = target.id))
        .acting_as(&manager)
        .await
        .assert_status(403);
}

#[laravel::test]
async fn an_account_without_a_role_is_denied_everything(app: Application) {
    let roleless = User::factory().create().await.unwrap();

    app.get("/users").acting_as(&roleless).await.assert_status(403);
    app.get("/activity").acting_as(&roleless).await.assert_status(403);
    app.get("/users/export/pdf")
        .acting_as(&roleless)
        .await
        .assert_status(403);
}

#[laravel::test]
async fn an_admin_is_allowed_everything(app: Application) {
    let admin = seeded("admin@example.com").await;

    app.get("/users").acting_as(&admin).await.assert_successful();
    app.get("/users/create").acting_as(&admin).await.assert_successful();
    app.get("/activity").acting_as(&admin).await.assert_successful();
}
