use laravel::http::{Middleware, Next, Request, Response};
use spatie_permission::PermissionRegistrar;

use crate::authorization::GUARD;
use crate::models::{Page, PagePermission, User};

#[derive(Debug, Clone, Copy)]
pub enum PageAction {
    Read,
    Add,
    Update,
    Remove,
}

#[derive(Debug, Clone)]
pub struct RequirePagePermission {
    pub action: PageAction,
}

impl RequirePagePermission {
    pub fn read() -> Self {
        Self {
            action: PageAction::Read,
        }
    }
    pub fn add() -> Self {
        Self {
            action: PageAction::Add,
        }
    }
    pub fn update() -> Self {
        Self {
            action: PageAction::Update,
        }
    }
    pub fn remove() -> Self {
        Self {
            action: PageAction::Remove,
        }
    }
}

impl Middleware for RequirePagePermission {
    async fn handle(&self, request: Request, next: Next) -> laravel::Result<Response> {
        let user: User = match request.user::<User>().await? {
            Some(u) => u,
            None => return Err(laravel::abort(401)),
        };

        let registrar = laravel::resolve::<PermissionRegistrar>().await?;
        let role_names = registrar.for_model(&user)?.get_role_names().await?;
        let role_name = match role_names.first() {
            Some(name) => name.clone(),
            None => return Err(laravel::abort(403)),
        };

        let role = match registrar.find_role(role_name.as_str(), GUARD, None).await.ok() {
            Some(r) => r,
            None => return Err(laravel::abort(403)),
        };

        let path = request.path();
        let pages = Page::query().get().await?;
        let page = pages
            .into_iter()
            .filter(|p| {
                let base = p.route_path.trim_end_matches('/');
                path == base || path.starts_with(&format!("{base}/"))
            })
            .max_by_key(|p| p.route_path.len());

        let page = match page {
            Some(p) => p,

            None => return Err(laravel::abort(403)),
        };

        let perm = PagePermission::query()
            .filter(PagePermission::role_id.eq(role.id) & PagePermission::page_id.eq(page.id))
            .first()
            .await?;

        let allowed = match perm {
            Some(p) => match self.action {
                PageAction::Read => p.can_read,
                PageAction::Add => p.can_add,
                PageAction::Update => p.can_update,
                PageAction::Remove => p.can_remove,
            },
            None => false,
        };

        if allowed {
            Ok(next.run(request).await)
        } else {
            Err(laravel::abort(403))
        }
    }
}
