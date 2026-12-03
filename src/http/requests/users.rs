use laravel::validation::Sometimes;

use crate::models::User;

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct StoreUser {
    #[validate(required, max_length = 255)]
    pub name: String,
    #[validate(required, email, max_length = 255, unique(User::email))]
    pub email: String,
    #[validate(required, min_length = 8)]
    pub password: String,

    #[fill(skip)]
    pub role: Option<String>,
}

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct UpdateUser {
    #[validate(required, max_length = 255)]
    pub name: String,
    #[validate(required, email, max_length = 255, unique(User::email, ignore = route::<User>("user")))]
    pub email: String,

    #[validate(min_length = 8)]
    #[fill(skip)]
    pub password: Sometimes<Option<String>>,

    #[fill(skip)]
    pub role: Option<String>,
}
