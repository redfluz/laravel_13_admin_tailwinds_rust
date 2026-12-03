use laravel::testing::prelude::*;
use spatie_activitylog::Activity;

use app::models::User;

async fn admin() -> User {
    User::query()
        .filter(User::email.eq("admin@example.com"))
        .first_or_fail()
        .await
        .unwrap()
}

#[laravel::test]
async fn the_landing_page_lists_users(app: Application) {
    app.get("/")
        .acting_as(&admin().await)
        .await
        .assert_inertia()
        .component("Users/Index")
        .has("users");
}

#[laravel::test]
async fn creating_a_user_records_an_activity(app: Application) {
    app.post("/users")
        .acting_as(&admin().await)
        .form([
            ("name", "New Person"),
            ("email", "new-person@example.com"),
            ("password", "secret-password"),
        ])
        .await
        .assert_redirect_to("/users");

    let created = User::query()
        .filter(User::email.eq("new-person@example.com"))
        .first()
        .await
        .unwrap()
        .unwrap();

    let record = Activity::query()
        .filter(Activity::event.eq("created"))
        .first()
        .await
        .unwrap()
        .unwrap();

    assert_eq!(record.subject_id.as_deref(), Some(created.id.to_string().as_str()));
    assert!(
        record
            .attribute_changes
            .as_object()
            .is_none_or(|changes| changes.is_empty())
    );
}

#[laravel::test]
async fn updating_a_user_records_the_changed_fields(app: Application) {
    let target = User::factory().create().await.unwrap();

    app.put(format!("/users/{id}", id = target.id))
        .acting_as(&admin().await)
        .form([("name", "Renamed"), ("email", target.email.as_str())])
        .await
        .assert_redirect_to("/users");

    let record = Activity::query()
        .filter(Activity::event.eq("updated"))
        .first()
        .await
        .unwrap()
        .unwrap();

    let changes = record.attribute_changes;

    assert_eq!(changes["name"]["new"].as_str(), Some("Renamed"));
    assert!(changes.get("email").is_none());
}

#[laravel::test]
async fn leaving_the_password_blank_keeps_it(app: Application) {
    let target = User::factory().create().await.unwrap();
    let before = target.password.clone();

    app.patch(format!("/users/{id}", id = target.id))
        .acting_as(&admin().await)
        .form([("name", "Same Name"), ("email", target.email.as_str())])
        .await
        .assert_redirect_to("/users");

    let after = User::find(target.id).await.unwrap().unwrap().password;

    assert_eq!(before, after);
}

#[laravel::test]
async fn deleting_a_user_is_recorded_before_the_row_goes(app: Application) {
    let target = User::factory().create().await.unwrap();

    app.delete(format!("/users/{id}", id = target.id))
        .acting_as(&admin().await)
        .await
        .assert_redirect_to("/users");

    assert!(User::find(target.id).await.unwrap().is_none());

    let record = Activity::query()
        .filter(Activity::event.eq("deleted"))
        .first()
        .await
        .unwrap()
        .unwrap();

    assert_eq!(record.description, format!("Deleted user #{}", target.id));
}

#[laravel::test]
async fn the_user_list_can_be_printed_as_a_pdf(app: Application) {
    let response = app.get("/users/export/pdf").acting_as(&admin().await).await;

    response.assert_successful().assert_download("users.pdf");
    assert_eq!(response.header("content-type"), Some("application/pdf"));
}
