use laravel::console::{Console, command};
use laravel::container::Inject;
use laravel::foundation::Inspiring;

#[command("inspire")]
async fn inspire(console: &mut Console, inspiring: Inject<Inspiring>) {
    console.line(inspiring.quote());
}
