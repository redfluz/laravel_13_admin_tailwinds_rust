use spatie_permission::Role;

#[laravel::input]
#[validate(authenticated)]
pub struct StoreRole {
    #[validate(required, min_length = 1, max_length = 40, unique(Role::name))]
    pub name: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateRole {
    #[validate(
        required,
        min_length = 1,
        max_length = 40,
        unique(Role::name, ignore = route::<Role>("role"))
    )]
    pub name: String,
}
