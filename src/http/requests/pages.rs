use crate::models::Page;

#[laravel::input(fills = Page)]
#[validate(authenticated)]
pub struct StorePage {
    #[validate(required, min_length = 1, max_length = 100)]
    pub name: String,
    #[validate(required, min_length = 1, max_length = 200, unique(Page::route_path))]
    pub route_path: String,
    #[validate(max_length = 100)]
    pub icon: String,
    pub order: i64,
}

#[laravel::input(fills = Page)]
#[validate(authenticated)]
pub struct UpdatePage {
    #[validate(required, min_length = 1, max_length = 100)]
    pub name: String,
    #[validate(required, min_length = 1, max_length = 200, unique(Page::route_path, ignore = route::<Page>("page")))]
    pub route_path: String,
    #[validate(max_length = 100)]
    pub icon: String,
    pub order: i64,
}
