use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Message {
    pub id: i64,
    pub sender_id: i64,
    pub receiver_id: i64,
    pub parent_id: Option<i64>,
    pub message: Option<String>,
    pub attachment: Option<String>,
    pub attachment_type: Option<String>,
    pub original_name: Option<String>,
    pub is_read: bool,
    pub deleted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SendMessage {
    #[validate(max_length = 5000)]
    pub message: Option<String>,
    pub attachment: Option<laravel::http::UploadedFile>,
    pub parent_id: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct DeleteMessage {
    #[validate(required, one_of("me", "everyone"))]
    pub mode: String,
}
