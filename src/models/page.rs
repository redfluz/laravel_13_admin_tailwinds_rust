use laravel::model::model;

#[model]
pub struct Page {
    pub id: i64,
    pub name: String,

    pub route_path: String,

    pub icon: String,
    pub order: i64,
    pub created_at: laravel::time::Timestamp,
    pub updated_at: laravel::time::Timestamp,
}
