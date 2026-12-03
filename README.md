# Redfluz CRUD — Rust

Redfluz is a Laravel for Rust, Inertia, React, and Tailwind CSS CRUD application with custom role-based page permissions, activity history, direct messages, and self-service profile settings.

- YouTube: [youtube.com/@redfluz](https://youtube.com/@redfluz)
- GitHub: [github.com/redfluz](https://github.com/redfluz)

## Local setup

Requirements: Rust (edition 2024), Node.js 22.18+ (or 24.11+/26+), and Google Chrome or Chromium for PDF export. SQLite is used by default.

```sh
cp .env.example .env
npm install
laravel migrate:fresh --seed
laravel dev
```

`laravel dev` runs the Rust server, queue worker, and Vite. If the Laravel CLI is unavailable, use `cargo run -- migrate:fresh --seed` to reset and seed the configured database, then run `npm run dev` to start those development processes. The `migrate:fresh` command resets the database. Open [http://localhost:8000](http://localhost:8000). Seeded accounts use `password`:

| Role | Email |
| --- | --- |
| Administrator | `admin@example.com` |
| Content Manager | `manager@example.com` |
| Read Only | `viewer@example.com` |

## Checks

```sh
cargo check
cargo test
npm run types:check
npm run build
```

## License

Redfluz-authored project code is licensed for hobby and other noncommercial use under [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0). Commercial use requires separate written permission from Redfluz. Third-party dependencies retain their own licenses. See `LICENSE` for the license notice.
