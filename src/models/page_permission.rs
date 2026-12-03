use laravel::model::model;

#[model]
pub struct PagePermission {
    pub id: i64,
    pub role_id: i64,
    pub page_id: i64,
    pub can_read: bool,
    pub can_add: bool,
    pub can_update: bool,
    pub can_remove: bool,
    pub created_at: laravel::time::Timestamp,
    pub updated_at: laravel::time::Timestamp,
}
