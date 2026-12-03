use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};
use spatie_pdf::drivers::{ChromeConfig, ChromeDriver};
use spatie_pdf::{PdfBuilder, PdfFactory};
use spatie_permission::Role;

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_config(|config, env| config.filesystems = crate::config::filesystems::filesystems(env))
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_schema(laravel::db::schema!("database/schema"))
        .with_providers(|providers| {
            providers.add(spatie_activitylog::service_provider());

            providers.add(spatie_permission::service_provider::<User, Role>());

            providers.add(spatie_pdf::service_provider(pdf_factory()));
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

fn pdf_factory() -> PdfFactory {
    PdfFactory::new(PdfBuilder::new(ChromeDriver::trusted_network(ChromeConfig::default())))
}

pub fn create() -> Application {
    configure().create()
}
