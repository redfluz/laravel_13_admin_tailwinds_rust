use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use spatie_activitylog::Activity;

use crate::models::User;

pub async fn index() -> laravel::Result<Page> {
    let activities = Activity::query()
        .order_by(Activity::created_at.desc())
        .limit(100)
        .get()
        .await?;

    let causers: HashMap<i64, String> = User::query()
        .get()
        .await?
        .into_iter()
        .map(|user| (user.id, user.name))
        .collect();

    Ok(inertia::render("Activity/Index", props! { activities, causers }))
}
