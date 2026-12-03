use std::collections::HashMap;

#[derive(serde::Deserialize)]
pub struct PageActions {
    #[serde(default)]
    pub can_read: bool,
    #[serde(default)]
    pub can_add: bool,
    #[serde(default)]
    pub can_update: bool,
    #[serde(default)]
    pub can_remove: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SyncPagePermissions {
    #[validate(required)]
    pub role_id: i64,
    #[serde(default)]
    pub pages: HashMap<i64, PageActions>,
}
