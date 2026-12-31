# 📈 Better Uptime | See every time your website went down

---

**Better Uptime** is a website uptime monitor. Add your websites, and it opens each one every three minutes, records whether it answered and how long it took, and shows the history on a dashboard.

---

### ✅ Core Features

- **Regular Checks**: Every website is checked every 3 minutes, once per region
- **Dashboard**: Current status, total up and down counts, and the latest 30 checks for each website
- **Check Details**: Hover or tap a bar to see its date, time and response time
- **History Graph**: Open a bigger graph for the last 3 hours, 24 hours or 7 days
- **Manage Websites**: Add, edit and delete websites, one at a time or several at once
- **Accounts**: Sign up and sign in, and only see your own websites

---

### 🚦 Up or Down

- **Up**: The page loads successfully within 10 seconds (redirects are followed)
- **Down**: The page returns an error such as 404 or 500, takes longer than 10 seconds, or can't be reached

---

### 🔄 How It Works

```
pusher  ──►  Redis stream  ──►  workers (one per region)  ──►  Postgres  ──►  api  ──►  web
```

1. The **pusher** adds every website to a Redis stream, then exits. It is started again every 3 minutes
2. Each region has its own **consumer group**, so every region checks every website
3. The **workers** open the websites and save the status and response time in Postgres
4. The **api** serves the results, and the **web** dashboard refreshes every minute

---

### ⚙️ Tech Stack

- **Monorepo**: Turborepo + Bun workspaces
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express on Bun (REST API, JWT auth, zod)
- **Queue**: Redis Streams with consumer groups
- **Data**: PostgreSQL with Prisma

---

### 🗂️ Project Structure

```
apps/
  web/               Next.js frontend (landing page and dashboard)  :3000
  api/               REST API — auth, websites, checks              :4000
  pusher/            Adds every website to the Redis stream
  worker/            Checks the websites and saves the results
  tests/             API tests
packages/
  store/             Prisma schema, migrations, seed and client
  redisClient/       Shared Redis client and stream helpers
  ui/                Shared React components
  eslint-config/     Shared ESLint config
  typescript-config/ Shared TypeScript config
docker/              Dockerfiles for web, api, worker and pusher
```

---

### 🔌 API

All `/website` and `/websites` routes need the token from `/user/signin` in the `Authorization` header.

| Method | Route | What it does |
|---|---|---|
| `POST` | `/user/signup` | Create an account |
| `POST` | `/user/signin` | Sign in and get a token (valid for 5 days) |
| `GET` | `/websites` | Your websites, with counts and the latest 30 checks |
| `POST` | `/website` | Add a website |
| `PUT` | `/website/:websiteId` | Change its address |
| `DELETE` | `/website/:websiteId` | Delete one website |
| `DELETE` | `/websites` | Delete several (`{ "websiteIds": [...] }`) or all (`{ "all": true }`) |
| `GET` | `/website/:websiteId/checks?range=24h` | Its checks in the last `3h`, `24h` or `7d` |
| `GET` | `/health` | Check that the api is running (no token) |

---

### 🚀 Getting Started

You need [Bun](https://bun.sh) 1.5 and Docker.

**With Docker Compose** (Postgres, Redis and all the apps):

1. Copy `.env.example` to `.env` and fill it in. Add the variables that aren't in the example yet:

   ```sh
   POSTGRES_USER=uptime
   POSTGRES_PASSWORD=choose-a-password
   POSTGRES_DB=uptime
   DATABASE_URL=postgresql://uptime:choose-a-password@postgres:5432/uptime
   REDIS_URL=redis://redis:6379
   JWT_SECRET=choose-a-long-secret
   ALLOWED_ORIGIN=http://localhost:3000
   ```

2. Put the same database in `packages/store/.env`, but with `localhost`, because migrations run from your terminal:

   ```sh
   DATABASE_URL=postgresql://uptime:choose-a-password@localhost:5432/uptime
   ```

3. Create the tables and regions:

   ```sh
   bun install
   bun run db:generate
   docker compose up -d --wait postgres
   bun run db:migrate
   bun run db:seed
   ```

4. Build the web image for your computer (the api address is fixed at build time), then start everything:

   ```sh
   docker build -f docker/Dockerfile.web --build-arg NEXT_PUBLIC_BACKEND_URL=http://localhost:4000 -t kanishka054/uptime:web .
   docker compose up -d
   ```

Then open http://localhost:3000.

Compose uses the ready-made images from Docker Hub, not your local code. Run `docker compose pull api` to get a newer version of an image, or build it yourself to try your own changes.

**Or run the apps locally**, with your own Postgres and Redis on `localhost`:

Each app reads the `.env` file in its own folder:

| File | Variables |
|---|---|
| `packages/store/.env` | `DATABASE_URL` |
| `apps/api/.env` | `DATABASE_URL`, `JWT_SECRET`, `PORT`, `ALLOWED_ORIGIN` |
| `apps/worker/.env` | `DATABASE_URL`, `REDIS_URL`, `REGION_ID`, `WORKER_ID` |
| `apps/pusher/.env` | `DATABASE_URL`, `REDIS_URL` |
| `apps/web/.env` | `NEXT_PUBLIC_BACKEND_URL` |

`REGION_ID` must be one of the ids in `packages/store/prisma/seed.ts`.

```sh
bun install
bun run db:generate
bun run db:migrate
bun run db:seed

# each in its own terminal
bun run start:api
bun run start:worker
bun run dev            # web

bun run start:pusher   # runs once, so run it again for new checks
```

---

### 🧪 Tests

The tests need a running api and a **test** database, because they create fake users and websites. The api and the tests must use the same database.

```sh
export DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/uptime_test
export BACKEND_URL=http://localhost:4000
bun test apps/tests
```

---

### ☁️ Deployment

- **CI**: GitHub Actions runs the type checks and tests on every pull request and push to `main`, with a temporary Postgres
- **Images**: If the tests pass, it builds a Docker image for each app that changed (tagged with the commit SHA) and pushes it to Docker Hub
- **Migrations**: Run by hand, before deploying code that needs them
- **Kubernetes**: Planned, with a CronJob for the pusher and one worker Deployment per region
