use laravel::auth::Authenticate;
use laravel::prelude::*;
use laravel::routing::{Action, resource};

use crate::http::handlers::{activity, auth, home, messages, page_permissions, pages, profile, roles, users};
use crate::http::middleware::RequirePagePermission;

pub fn routes(route: &mut Router) {
    route.middleware(laravel::auth::RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);
        route.get("/profile", profile::edit);
        route.patch("/profile/email", profile::update_email);
        route.patch("/profile/password", profile::update_password);
        route.get("/", home::index);
        route.get("/messages", messages::index);
        route.get("/messages/{user}", messages::show);
        route.post("/messages/{user}/send", messages::send);
        route.post("/messages/{user}/mark-read", messages::mark_read);
        route.delete("/messages/message/{message}", messages::destroy);
        route.get("/messages/{message}/attachment", messages::attachment);
        route.delete("/messages/{user}/conversation", messages::destroy_conversation);

        route
            .get("/users/export/pdf", users::export)
            .middleware(RequirePagePermission::read());

        resource!(users)
            .middleware_for(Action::Index, RequirePagePermission::read())
            .middleware_for([Action::Create, Action::Store], RequirePagePermission::add())
            .middleware_for([Action::Edit, Action::Update], RequirePagePermission::update())
            .middleware_for(Action::Destroy, RequirePagePermission::remove());

        resource!(roles::{index, create, store, edit, update, destroy})
            .middleware_for(Action::Index, RequirePagePermission::read())
            .middleware_for([Action::Create, Action::Store], RequirePagePermission::add())
            .middleware_for([Action::Edit, Action::Update], RequirePagePermission::update())
            .middleware_for(Action::Destroy, RequirePagePermission::remove());

        resource!(pages::{index, create, store, edit, update, destroy})
            .middleware_for(Action::Index, RequirePagePermission::read())
            .middleware_for([Action::Create, Action::Store], RequirePagePermission::add())
            .middleware_for([Action::Edit, Action::Update], RequirePagePermission::update())
            .middleware_for(Action::Destroy, RequirePagePermission::remove());

        route
            .get("/page-permissions", page_permissions::index)
            .middleware(RequirePagePermission::read());
        route
            .put("/page-permissions", page_permissions::update)
            .middleware(RequirePagePermission::update());

        route
            .get("/activity", activity::index)
            .middleware(RequirePagePermission::read());
    });

    route.fallback(async || laravel::abort(404));
}
