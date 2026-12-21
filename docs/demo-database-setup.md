# Disposable demo database

A seed creates synthetic records **after** the backend has a PostgreSQL connection. Pulling this repository does not grant access to Neon, and the seed does not contain a connection string or any existing account credentials.

## Connect and migrate

1. Create a database named `ilmconnect_demo` on local PostgreSQL or on a **separate non-production Neon branch**. Never create or seed it on the production branch. This is also separate from the owner's `waitlist-preview` database, which already has existing accounts and data.
2. In `backend/`, install dependencies and make the demo URLs available to your local shell from a private secret store, or in your untracked backend `.env` for regular app development. Use the demo database's direct URL for migrations (`DATABASE_URL_UNPOOLED`) and its pooled Neon URL for the running backend (`DATABASE_URL`). For local PostgreSQL both URLs can be the same. Confirm the branch and database before running migrations. Do not paste URLs into Git, chat, or command history.
3. Run `npm run deploy:prepare` from `backend/`. This applies migrations, creates the pricing catalog and currency reference rows, and builds the API. A seed is **not** part of deployment.
4. In the shell that runs the seed, set `SEED_DATABASE_URL` to the demo database's connection string and `SEED_ADMIN_PASSWORD` to a unique password you control (at least 16 characters and at most 72 bytes). The seed reads these from the shell; it does not load a dotenv file or fall back to `DATABASE_URL`. Run `npm run db:seed:demo`.

The seed fills the remaining application tables, including a waitlist enquiry, teacher application, and support ticket. It uses stable fixture IDs, skips duplicates, and never deletes or overwrites existing rows. The password reset fixture is expired and has no user-facing token. Material attachments and teacher CV data are synthetic placeholders. No emails, payments, uploads, or payouts are sent.

Sign into the demo API-backed admin portal using `admin@ilmconnect.example` and the password you supplied on the first run. Rerunning the seed does not change that password. For a deployed **demo-only** frontend, configure its `NEXT_PUBLIC_API_URL` separately and rebuild it.

## Existing shared preview

To use the existing IlmConnect admin accounts on the owner's GitHub preview, **do not run this seed**. Configure the backend's private Preview environment with connection strings for the already migrated Neon `waitlist-preview` database, then point the frontend at that Preview API. That setup requires access to the hosting project and appropriate database credentials, not the seed.
