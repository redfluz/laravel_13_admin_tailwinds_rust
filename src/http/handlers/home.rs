use laravel::inertia::Page;

use crate::http::handlers::users;

pub async fn index() -> laravel::Result<Page> {
    users::index().await
}
