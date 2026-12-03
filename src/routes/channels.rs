use laravel::broadcast::Channels;
use laravel::routing::Params;

pub fn routes(channel: &mut Channels) {
    channel.private("example-channel", async || true);
    channel.private(
        "chat.{user_id}",
        |Params(user_id): Params<i64>, request: laravel::http::Request| async move {
            let authenticated = request.user::<crate::models::User>().await?;
            Ok(authenticated.is_some_and(|user| user.id == user_id))
        },
    );
}
