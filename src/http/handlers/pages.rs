use laravel::auth::Authenticated;
use laravel::inertia::{self, Page as InertiaPage, props};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::json;

use crate::authorization::seed_permissions_for_page;
use crate::http::requests::pages::{StorePage, UpdatePage};
use crate::models::{Page, User};

pub async fn index() -> laravel::Result<InertiaPage> {
    let pages = Page::query().order_by(Page::order.asc()).get().await?;

    Ok(inertia::render("Pages/Index", props! { pages }))
}

pub async fn create() -> InertiaPage {
    inertia::render("Pages/Create", props! {})
}

pub async fn store(_actor: Authenticated<User>, Valid(input): Valid<StorePage>) -> laravel::Result<Redirect> {
    let page = create!(Page {
        name: input.name,
        route_path: input.route_path,
        icon: input.icon,
        order: input.order,
    })
    .await?;

    seed_permissions_for_page(&page).await?;

    Ok(redirect!(index).with(
        "status",
        "Page added. Go to Page Permissions to open access for each role.",
    ))
}

pub async fn edit(page: Page) -> laravel::Result<InertiaPage> {
    Ok(inertia::render(
        "Pages/Edit",
        props! { page => json!({
            "id": page.id,
            "name": page.name,
            "route_path": page.route_path,
            "icon": page.icon,
            "order": page.order,
        }) },
    ))
}

pub async fn update(
    _actor: Authenticated<User>,
    mut page: Page,
    Valid(input): Valid<UpdatePage>,
) -> laravel::Result<Redirect> {
    page.update()
        .name(input.name)
        .route_path(input.route_path)
        .icon(input.icon)
        .order(input.order)
        .await?;

    Ok(redirect!(index).with("status", "Page saved."))
}

pub async fn destroy(_actor: Authenticated<User>, page: Page) -> laravel::Result<Redirect> {
    page.delete().await?;

    Ok(redirect!(index).with("status", "Page removed."))
}
