use laravel::testing::prelude::*;
use spatie_activitylog::Activity;

use app::models::User;

async fn seeded(email: &str) -> User {
    User::query()
        .filter(User::email.eq(email))
        .first_or_fail()
        .await
        .unwrap()
}

#[laravel::test]
async fn guests_are_sent_to_the_login_page(app: Application) {
    app.get("/").await.assert_redirect_to("/login");
    app.get("/users").await.assert_redirect_to("/login");
    app.get("/activity").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_login_page_is_for_guests(app: Application) {
    app.get("/login").await.assert_inertia().component("Auth/Login");

    app.get("/login")
        .acting_as(&seeded("admin@example.com").await)
        .await
        .assert_redirect_to("/");
}

#[laravel::test]
async fn signing_in_lands_on_the_user_list(app: Application) {
    app.post("/login")
        .form([("email", "Admin@Example.com"), ("password", "password")])
        .await
        .assert_authenticated()
        .assert_redirect_to("/");
}

#[laravel::test]
async fn a_wrong_password_keeps_the_visitor_a_guest(app: Application) {
    app.post("/login")
        .form([("email", "admin@example.com"), ("password", "not-the-password")])
        .await
        .assert_redirect();
}

#[laravel::test]
async fn a_rejected_sign_in_is_recorded_anonymously(app: Application) {
    app.post("/login")
        .form([("email", "admin@example.com"), ("password", "nope")])
        .await;

    let failure = Activity::query()
        .filter(Activity::event.eq("failed"))
        .first()
        .await
        .unwrap();

    assert_eq!(failure.unwrap().causer_id, None);
}

#[laravel::test]
async fn signing_in_and_out_are_recorded(app: Application) {
    let response = app
        .post("/login")
        .form([("email", "admin@example.com"), ("password", "password")])
        .await;

    assert!(
        Activity::query()
            .filter(Activity::event.eq("login"))
            .first()
            .await
            .unwrap()
            .is_some()
    );

    app.post("/logout")
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/login");

    assert!(
        Activity::query()
            .filter(Activity::event.eq("logout"))
            .first()
            .await
            .unwrap()
            .is_some()
    );
}
