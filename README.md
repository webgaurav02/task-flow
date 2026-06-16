# TaskFlow

A full-stack task management dashboard built with Next.js and PostgreSQL. Users sign up, manage their tasks (create, edit, complete, delete) across projects with assignees and tags, and filter, search and sort from a sidebar dashboard. An admin role can view tasks across all users.

The UI follows a monochrome design (near-black ink on warm off-white, Archivo + JetBrains Mono, one crimson-rose accent reserved for high-priority / overdue items). The REST API is built with Next.js Route Handlers, so the frontend and backend live in a single project.

## Features

- **Auth** – email/password signup and login with JWT stored in an httpOnly cookie. Passwords are hashed with bcrypt. Auth state survives a page refresh and route access is guarded by middleware.
- **Tasks** – full CRUD with title, description, status (To Do / In Progress / In Review / Done), priority, due date, **project**, **assignee**, **tag** and **file attachments**. Validation on every write, consistent error responses and proper status codes.
- **Dashboard** – sidebar with smart views (All, Today, Upcoming, High Priority, Completed) and a clickable project list, status tabs with live counts, and a sortable task table.
- **Admin** – view every user's tasks, plus a user-management page to change roles (promote / demote) and remove users, guarded against deleting your own account or removing the last admin.
- **Search / filter / sort** – search across title, project, tag and assignee; filter by status and project; sort by due date, priority, name or status; numbered pagination. They all work together.
- **Quality frontend** – TanStack Query for caching (stale-while-revalidate, kept-previous-data on paging, query invalidation), optimistic complete/delete with rollback, and graceful loading / empty / error states. Responsive on mobile and desktop.
- **Bonus (all eight)** – admin role (view all users' tasks), **real-time updates over SSE**, optimistic UI with rollback, **task attachments (file uploads)**, per-task activity log, dark mode with a persisted preference, Dockerized one-command setup, and a GitHub Actions CI pipeline.

## Tech stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Styling:** CSS design tokens + Tailwind CSS v4; Archivo + JetBrains Mono fonts
- **Data/caching:** TanStack Query + axios
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Validation:** zod
- **Tests:** Vitest

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or Docker)

## Getting started

### Option A — Docker (one command)

Requires Docker and Docker Compose. This starts PostgreSQL and the app, runs migrations automatically, and serves on port 3000.

```bash
docker compose up --build
```

Then seed reference data and the demo accounts once (the app container is reachable as `app`):

```bash
docker compose exec app npm run db:seed
```

Then open http://localhost:3000.

### Option B — Local

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a database and copy the env file:

   ```bash
   createdb taskflow
   cp .env.example .env
   ```

   Edit `.env` and set `DATABASE_URL` to your connection string and `JWT_SECRET` to any long random string.

3. Run the migrations:

   ```bash
   npx prisma migrate deploy
   ```

4. (Optional) Seed demo accounts and sample tasks:

   ```bash
   npm run db:seed
   ```

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

### Demo accounts (after seeding)

| Role  | Email              | Password    |
| ----- | ------------------ | ----------- |
| Admin | admin@taskflow.dev | password123 |
| User  | user@taskflow.dev  | password123 |

The seed also creates a few extra team members as users (their emails are printed when the seed runs). Display names are pulled from real profiles via randomuser.me.

## Deploying to Render

`next build` is memory-hungry, so the production image is **built by GitHub Actions** (its runners have ~8 GB of RAM) and pushed to the GitHub Container Registry. **Render only pulls and runs that prebuilt image** — it never builds the app, so a small instance can't run out of memory.

```
push to main ─▶ GitHub Actions builds the Docker image ─▶ ghcr.io/<you>/<repo>:latest ─▶ Render pulls + runs
```

On boot the container runs `prisma migrate deploy` and starts Next.js on Render's injected `$PORT`.

### One-time setup

1. **Push to GitHub.** `.github/workflows/docker-publish.yml` builds the image and publishes `ghcr.io/<owner>/<repo>:latest`.
2. **Make the image pullable.** In the repo's _Packages_, open the package and set visibility to **public** so Render can pull it without credentials (the image contains no secrets — `.env` is excluded). For a private image, add a Render registry credential instead.
3. **Update `render.yaml`** — set `image.url` to your path (e.g. `ghcr.io/webgaurav02/rival-assignment:latest`).
4. **Create the Blueprint.** Render → _New → Blueprint_ → pick this repo. It provisions a free Postgres database and a web service from the image, wires `DATABASE_URL` from the database and generates `JWT_SECRET`.
5. **Seed once (optional).** From the service's Render Shell: `npm run db:seed`.

### Auto-deploy on every push

Put the service's **Deploy Hook** URL (Render → service → Settings) into a repo secret named `RENDER_DEPLOY_HOOK`. The workflow pings it after each image push, so `main` redeploys automatically.

### Manual setup (no blueprint)

- **New → PostgreSQL** (free).
- **New → Web Service → Deploy an existing image** → `ghcr.io/<owner>/<repo>:latest`.
- Env vars: `DATABASE_URL` (the database's internal connection string), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, and the four `R2_*` values for attachments.
- If Prisma can't reach the database, append `?sslmode=require` to `DATABASE_URL`.

## Environment variables

See `.env.example`.

| Variable         | Description                   |
| ---------------- | ----------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string  |
| `JWT_SECRET`     | Secret used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`)    |
| `NODE_ENV`       | `development` or `production` |
| `R2_ACCOUNT_ID`        | Cloudflare R2 account id (for attachments) |
| `R2_ACCESS_KEY_ID`     | R2 API token access key id           |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret access key       |
| `R2_BUCKET`            | R2 bucket name                       |

## Scripts

| Script               | Description                                 |
| -------------------- | ------------------------------------------- |
| `npm run dev`        | Start the dev server                        |
| `npm run build`      | Production build                            |
| `npm run start`      | Start the production server                 |
| `npm test`           | Run the test suite                          |
| `npm run db:seed`    | Seed demo data                              |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`)  |

## API

All task routes require authentication (the JWT cookie). Responses are JSON. Errors use the shape `{ "error": "message", "details"?: [...] }`.

| Method | Endpoint                  | Description                        |
| ------ | ------------------------- | ---------------------------------- |
| POST   | `/api/auth/signup`        | Create an account and sign in      |
| POST   | `/api/auth/login`         | Sign in                            |
| POST   | `/api/auth/logout`        | Sign out (clears the cookie)       |
| GET    | `/api/auth/me`            | Current user                       |
| GET    | `/api/tasks`              | List the user's tasks              |
| POST   | `/api/tasks`              | Create a task                      |
| GET    | `/api/tasks/:id`          | Get a single task                  |
| PATCH  | `/api/tasks/:id`          | Update a task                      |
| DELETE | `/api/tasks/:id`          | Delete a task                      |
| GET    | `/api/tasks/:id/activity` | Activity history for a task        |
| GET    | `/api/tasks/:id/attachments` | List a task's attachments       |
| POST   | `/api/tasks/:id/attachments` | Upload a file (multipart)       |
| GET    | `/api/tasks/:id/attachments/:attId` | Download an attachment    |
| DELETE | `/api/tasks/:id/attachments/:attId` | Delete an attachment      |
| GET    | `/api/tasks/stats`        | Sidebar + status-tab counts        |
| GET    | `/api/projects`           | List projects                      |
| GET    | `/api/members`            | List team members (assignees)      |
| GET    | `/api/events`             | Server-Sent Events stream (live updates) |
| GET    | `/api/admin/tasks`        | List all users' tasks (admin only) |
| GET    | `/api/admin/users`        | List all users (admin only)        |
| PATCH  | `/api/admin/users/:id`    | Change a user's role/name (admin only) |
| DELETE | `/api/admin/users/:id`    | Delete a user (admin only)         |

**`GET /api/tasks` query params:** `view` (`today` / `upcoming` / `priority` / `completed`), `status` (`TODO` / `IN_PROGRESS` / `IN_REVIEW` / `DONE`), `projectId`, `search` (matches title, project, tag, assignee), `sort` (`dueDate` / `priority` / `title` / `status`), `page`, `limit`.

## Testing

```bash
npm test
```

The tests cover input validation, the list query parsing (filter/search/sort/pagination), the activity-diff logic, and password hashing / JWT signing.

## Project structure

```
prisma/                 Prisma schema, migrations and seed
src/
  app/
    (app)/              Authenticated dashboard pages (tasks, admin)
    api/                Route handlers (auth, tasks, projects, members, admin)
    login, signup       Auth pages
  components/           UI components (sidebar, table, modals, primitives)
  hooks/                React Query hooks (auth, tasks, projects, members, stats)
  lib/                  Prisma client, auth, validation, query/format helpers
  middleware.js         Route protection
```

## Assumptions and trade-offs

- **Backend in Next.js.** The brief preferred Go but allowed another stack. I kept the API inside Next.js Route Handlers to ship one cohesive project in the stack I'm most productive in.
- **Auth boundary.** The real authorization check happens in the API routes (every task route verifies the JWT and ownership). `middleware.js` only does a lightweight cookie check to redirect page navigation — it's a UX guard, not the security boundary.
- **Owner vs admin.** Users can only read and modify their own tasks. The admin role can _view_ all tasks (read-only) but doesn't edit other people's tasks. Foreign tasks return `404` rather than `403` so the API doesn't reveal which ids exist.
- **Assignees are team members, not login users.** Projects and members are a shared, seeded workspace (a `Member` is just a name + initials for the avatar). A task is still owned by the user who created it; the assignee is a label and doesn't grant access. This keeps the owner-only auth model intact while matching the design.
- **Attachments are stored in Cloudflare R2** (S3-compatible). Uploads (capped at 5 MB, limited to images / PDF / common docs) go to an R2 bucket; Postgres only keeps the metadata and object key. They're managed from a task's edit dialog, since a task has to exist first.
- **Real-time uses SSE with an in-process event bus,** scoped to the task owner. This is correct for a single app instance (dev, `next start`, the Docker image); a multi-instance deployment would swap the in-memory bus for Redis pub/sub. The originating tab tags its mutations with a client id so it doesn't double-refetch on its own echo.
- **Attachment access is auth- and ownership-gated.** Both listing/upload and the download route verify the JWT and that the caller owns (or, for admins, can view) the task before doing anything; the download route then 302-redirects to the file's R2 URL. Files are served from R2's own domain rather than the app origin, so an uploaded file can't run as same-origin script. Trade-off: the bucket is currently served via its public R2 URL, so the object link itself isn't signed — locking the bucket down and swapping in short-lived presigned download URLs is the next step.
- **Seed data uses real people.** `npm run db:seed` fetches real profiles from randomuser.me (Indian names) for the team members and demo logins, falling back to a built-in list when offline.
- **User management is admin-only** and refuses to remove the last admin or let an admin delete their own account, so the workspace can't be locked out.
- **Status tabs and the Status dropdown** are bound to the same filter, so they stay in sync rather than stacking into an empty result.
- **Optimistic updates.** Completing and deleting a task update the cache immediately and roll back if the request fails. Create/edit refetch on success instead, since a new or edited task's position depends on the active sort/filter.
- **Priority sorting** relies on the Postgres enum declaration order (`LOW`, `MEDIUM`, `HIGH`), so sorting is by severity rather than alphabetical.
- **Due dates** are stored without a time component and compared at day granularity for the relative ("Today" / "Tomorrow" / overdue) display, anchored to the server's current date.
