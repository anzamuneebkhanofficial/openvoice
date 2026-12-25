# OpenVoice

OpenVoice is a public discussion platform for sharing opinions under a pseudonymous username. People can read public discussions without an account. An account is needed to post, vote, comment, or reply.

The project is designed to avoid collecting a real name, email address, or phone number for standard registration. Usernames, posts, votes, and comments are public. Do not post information you want to keep private.

## What it includes

- Public opinion feeds, categories, and search.
- Pseudonymous accounts and public profiles.
- Agree and disagree voting.
- Comments, replies, follows, and notifications.
- Account recovery codes and privacy settings.

OpenVoice is not a private messaging app. It does not include direct messages, calls, email registration, or phone registration.

## Screenshots

### Landing page

![OpenVoice landing page](screens/1.PNG)

### Discussion features

![OpenVoice discussion features](screens/2.PNG)

### Topics and privacy information

![OpenVoice topics and privacy information](screens/3.PNG)

### Home feed

![OpenVoice home feed](screens/4.PNG)

## Technology

- Web app: Next.js, React, and Tailwind CSS.
- API: Node.js and Express.
- Database: PostgreSQL on Neon.
- Data access and migrations: Prisma ORM with the `pg` driver and Prisma PostgreSQL adapter.

## Project layout

- `web/` — Next.js web app.
- `server/` — Express API, Prisma schema, migrations, and tests.
- `screens/` — product screenshots used above.

## Run locally

You need Node.js and npm. Install dependencies in each app directory:

```sh
cd web
npm install
cd ../../server
npm install
```

Set up the environment files:

1. Copy `server/.env.example` to `server/.env`.
2. Set `DATABASE_URL` to a PostgreSQL connection string.
3. Set `CLIENT_ORIGIN` to the exact web app origin, usually `http://localhost:3000`.
4. Copy `web/.env.example` to `web/.env.local`.
5. Set `NEXT_PUBLIC_API_URL` to the API URL, usually `http://localhost:4000/api`.

For local development, create the database schema and seed the standard categories:

```sh
cd server
npm run db:dev
```

Start the API and web app in separate terminals:

```sh
cd server
npm run dev
```

```sh
cd web
npm run dev
```

The web app runs at `http://localhost:3000`; the API runs at `http://localhost:4000`.

## Neon and production database changes

The Neon CLI pulls `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) into the ignored local env files. The API uses the pooled URL for regular requests. Prisma uses the direct URL for migrations when it is available, and falls back to `DATABASE_URL` for local databases.

Apply checked-in migrations to a production database with:

```sh
cd server
npx prisma migrate deploy
```

Run this as a release step before starting the API. Do not use `prisma migrate reset` on production. Create and review schema changes in development, commit the generated migration files, then deploy them.

For hosted deployments, configure these values as secrets in the hosting provider:

- API: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NODE_ENV=production`, `CLIENT_ORIGIN`, and any session settings required by `server/.env.example`.
- Web app: `NEXT_PUBLIC_API_URL`, pointing to the deployed API.

Never commit `.env`, `.env.local`, or database credentials.

## Build and tests

Build the web app:

```sh
cd web
npm run build
```

Generate the Prisma client, apply migrations, and seed the database (production build):

```sh
cd server
npm run build
```

Run API tests with:

```sh
cd server
npm test
```

## Open source and license

The source can be published publicly, but this repository does not currently include a `LICENSE` file. Until the project owner chooses and adds a license, others do not have an explicit grant to reuse, modify, or distribute the code. Add a license before describing the project as open source.
