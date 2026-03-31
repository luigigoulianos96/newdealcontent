# New Deal Prime Content Workflow

Production-oriented monorepo for listing + Instagram ingestion, matching, and content operations.

## Stack

- Frontend: React + Vite + TypeScript + Tailwind
- Backend: Node.js + Express + TypeScript
- Database: MongoDB + Mongoose
- Monorepo: npm workspaces

## Project Structure

```text
apps/
  api/        # Express API
  web/        # React app
packages/
  shared/     # Shared TypeScript types
```

## Prerequisites

- Node.js 20+
- npm 10+
- MongoDB running locally (default: `mongodb://localhost:27017/newdeal`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

3. Seed sample data:

```bash
npm run seed
```

4. Start API and web in separate terminals:

```bash
npm run dev -w @newdeal/api
npm run dev -w @newdeal/web
```

## Default Seeded Login Users

- `admin@newdeal.local` / `Admin123!`
- `creator@newdeal.local` / `Creator123!`
- `designer@newdeal.local` / `Designer123!`
- `copywriter@newdeal.local` / `Copy123!`

Open [http://localhost:5173](http://localhost:5173), login, and use the dashboard.

## Core API Endpoints

### Auth

- `POST /api/auth/login`
- `GET /api/auth/me`

### Listings

- `GET /api/listings`
- `POST /api/listings/sync`

### Instagram

- `POST /api/instagram/sync`

### Matching

- `POST /api/matching/run`
- `GET /api/matching/unposted`
- `GET /api/matching/repost-candidates`

### Content Tasks

- `POST /api/content-tasks`
- `GET /api/content-tasks`
- `GET /api/content-tasks/:id`
- `PATCH /api/content-tasks/:id`
- `POST /api/content-tasks/:id/assets`

Uploads are served at:

- `GET /uploads/content-tasks/<filename>`

## Verify Locally

1. `GET /api/health` returns `200`.
2. Login from UI succeeds.
3. Dashboard table loads listings.
4. `Create Content Task` opens detail page.
5. Draft caption autosave updates task.
6. Asset upload succeeds and appears in gallery.
7. Matching endpoints update listing statuses.

## Useful Commands

```bash
npm run lint
npm run typecheck
npm run format:check
```

## Deploy On Render (Internet)

This repo includes a blueprint file:

- `render.yaml` (deploys `newdeal-api` + `newdeal-web`)

### Steps

1. Push this repository to GitHub.
2. In Render, create a **Blueprint** from the repo (it reads `render.yaml`).
3. Set secret env vars in Render:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `VITE_API_URL` (set to your API public URL, e.g. `https://newdeal-api.onrender.com`)
4. Deploy both services.

### Important Production Note

Current asset uploads are saved to local disk (`/uploads/content-tasks`).
On free cloud instances, local disk is ephemeral. For persistent media, move uploads to object storage (e.g. Cloudinary/S3).

## Notes

- Instagram provider defaults to `mock`.
- Meta Graph API provider is scaffolded as placeholder.
- API requires JWT for protected routes.
