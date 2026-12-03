use laravel::config;
use laravel::config::filesystems::{Filesystems, LocalDisk};

#[config::section]
pub fn filesystems(env: &config::Env) -> Filesystems {
    let mut filesystems = Filesystems::from_env(env);
    filesystems.add_disk(
        "public",
        LocalDisk::new("storage/app/public").mount("/storage").public(),
    );
    filesystems
}
