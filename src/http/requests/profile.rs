use laravel::hash::Password;

use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateEmail {
    #[validate(required, email, max_length = 255, unique(User::email, ignore = user))]
    pub email: String,
    #[validate(required, current_password)]
    pub current_password: Password,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePassword {
    #[validate(required, current_password)]
    pub current_password: Password,
    #[validate(
        required,
        min_length = 8,
        confirmed,
        different("current_password"),
        messages(different = "The new password must be different from your current password.")
    )]
    pub password: Password,
}
