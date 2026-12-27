# Deploy ONG ENDEREK for free

This guide restores the backend after the old Render service
(`https://enderk.onrender.com`) went away, and points the live site
(`https://enderek.org`) at the new API.

Checked against vendor docs in December 2026.

## What this app needs

| Piece | Role |
| --- | --- |
| FastAPI backend in `backend/` | Projects, news, volunteers, translation |
| Postgres | Stores those records and media metadata |
| Cloudinary | Stores uploaded images and videos |
| Vite frontend | Static site, currently hosted on Render at `https://enderek.org` |

The backend is a long-running Python web service. It accepts multipart file
uploads and runs translation work after a save. Serverless hosts with small
request-body limits (Vercel 4.5 MB, Netlify functions) are a poor fit unless
uploads are redesigned.

## Recommended free stack

**Backend:** Render free web service  
**Database:** Neon free Postgres  
**Media:** existing Cloudinary account  
**Frontend:** keep the current Render static site

Why this combination:

- The frontend is already a Render static site on `enderek.org`. A Render web
  service is the smallest change for the owner.
- Render still offers a free web service: 512 MB RAM, sleeps after 15 minutes
  idle, about one minute to wake, 750 free instance hours per workspace per
  month. The frontend already pings `/health` every 14 minutes while a visitor
  has the site open.
- **Do not create another free Render Postgres database.** Free Render
  Postgres expires 30 days after creation, then Render deletes it after a
  14-day grace period. That matches a backend that worked and later vanished.
- Neon Free does not expire after 30 days. It includes 1 GB storage, 100
  CU-hours per project per month, and scales to zero after 5 minutes idle.
  Data stays when compute sleeps. Hitting the monthly compute quota suspends
  the database until the next month; it does not delete rows.
- Cloudinary Free is ongoing (25 credits, no time limit). Reuse the existing
  account if the dashboard still opens.

### Other options considered

| Option | Why it is not the first choice |
| --- | --- |
| Render free web + Render free Postgres | Database expires after 30 days and is then deleted. |
| Railway Free | $5 usage/month, no card. Fine fallback, but an always-awake API plus Postgres can exhaust the $5 and stop until the next cycle. Services sleep after 5–10 minutes. |
| Fly.io Free | Needs a card for the monthly $5. Managed Postgres is a $4 Developer plan that consumes that credit. |
| Koyeb | New signups need Pro at $29/month since February 2026. |
| Google Cloud Run + Cloud SQL | Cloud Run has an always-free request allowance, but it needs a billing account. Cloud SQL has no ongoing free tier. |
| Vercel / Netlify functions | Request bodies are about 4.5 MB. This admin uploads images and videos through the API. Netlify Functions also do not run Python. |
| Supabase Free Postgres | Works, but free projects pause after 1 week of low activity and must be resumed in the dashboard. Neon is simpler for a small always-available NGO site. |
| MongoDB Atlas / Turso | The backend is SQLAlchemy + Postgres. Switching databases would mean rewriting models. |
| SQLite on the web service | Render free disks are ephemeral. Data disappears on sleep, restart, or redeploy. |

Gotchas to expect:

- First visit after idle can take about a minute while Render wakes, plus a
  short Neon cold start.
- Render may suspend a free web service that sends an unusually large amount
  of outbound traffic (external database, Cloudinary, translation APIs). A
  small NGO site is unlikely to hit that; if it happens, move the API to
  Railway or a paid Render instance.
- If the frontend keep-alive ping runs all month, the free web service uses
  most of the 750 instance hours. Stay under that cap.

## Before you start: try to recover old data

1. Sign in to [Render](https://dashboard.render.com).
2. Look for the old Postgres database and the `enderk` web service.
3. If the database is expired but still inside the 14-day grace period,
   upgrade it, export the data, then continue with Neon.
4. If the database is already deleted, the projects, news, and volunteer
   applications are gone. This repository has no seed dump, SQL fixture, or
   archived copy of those rows.
5. Open the Cloudinary dashboard. If the old cloud is still there, keep those
   credentials. Uploaded files may still exist even though the database rows
   that pointed at them are gone. You can paste surviving image URLs when you
   recreate projects.

Static pages (home, about, interventions, donate, contact) live in the
frontend code and do not need the database.

## 1. Create a Neon database

1. Create a free account at [https://console.neon.tech](https://console.neon.tech).
2. Create a project. Name it `enderek`. Pick a region close to the Render
   service if you can (Frankfurt or US East are typical).
3. Open **Connect** and copy the connection string.
4. Prefer the pooled string for the running API (`-pooler` in the hostname).
   Keep `sslmode=require` on the URL.

Example shape (do not copy this literally):

```text
postgresql://USER:PASSWORD@ep-example-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

The API creates tables on startup. You can also run the schema step yourself
after the service is live:

```bash
cd backend
python -m app.init_db
```

There is no content seed. After the API is up, recreate projects and news
from `/admin`.

## 2. Confirm Cloudinary

1. Sign in at [https://cloudinary.com](https://cloudinary.com).
2. Copy **Cloud name**, **API Key**, and **API Secret**.
3. Optional: keep the folder name `enderek-projects`.

If the old Cloudinary account is gone, create a new free account. Old image
URLs will not work, and each project will need its photos uploaded again.

## 3. Deploy the backend on Render

1. Sign in to [https://dashboard.render.com](https://dashboard.render.com) with
   the GitHub account that can access `sidimohamed31/enderk`.
2. Click **New → Web Service**.
3. Connect `sidimohamed31/enderk`.
4. Set:
   - **Name:** `enderk-api` (or any name; the public URL will change)
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance type:** Free
   - **Health Check Path:** `/health`
5. Add environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `CLOUDINARY_CLOUD_NAME` | from Cloudinary |
| `CLOUDINARY_API_KEY` | from Cloudinary |
| `CLOUDINARY_API_SECRET` | from Cloudinary |
| `CLOUDINARY_FOLDER` | `enderek-projects` |
| `CORS_ORIGINS` | `https://enderek.org,https://www.enderek.org,http://localhost:5173` |
| `TRANSLATION_EMAIL` | optional email for MyMemory quota |
| `PYTHON_VERSION` | `3.12.3` |

6. Create the service and wait for the first deploy.
7. Open `https://YOUR-SERVICE.onrender.com/health`. You want:

```json
{"status":"ok","database":true,"cloudinary":true}
```

If `cloudinary` is `false`, file uploads will return 503 until the three
Cloudinary variables are set. Reads still work.

A Blueprint file, `render.yaml`, is in the repo if you prefer **New →
Blueprint**. You still paste the secret values yourself.

Copy the new backend URL. Example:
`https://enderk-api.onrender.com`.

## 4. Point the live frontend at the new API

The currently published JavaScript still calls `https://enderk.onrender.com`.
Vite bakes `VITE_API_BASE_URL` in at **build** time, so you must rebuild the
static site after changing it.

Places that used to hardcode the old Render URL:

- `src/lib/projectsApi.js`
- `src/lib/newsApi.js`
- `src/lib/volunteerApi.js`
- `src/components/MapAdmin.jsx` (`/admin/retranslate`)

Those now read `VITE_API_BASE_URL`. Local `npm run dev` still falls back to
`http://localhost:8000`. A production build with no `VITE_API_BASE_URL` will
refuse to call a guessed host.

On the existing Render static site for `enderek.org`:

1. Open the static site in the Render dashboard.
2. Go to **Environment**.
3. Set `VITE_API_BASE_URL` to the new backend URL, with no trailing slash.
4. Keep `VITE_ADMIN_PASSWORD` set to the admin page password.
5. Trigger **Manual Deploy → Deploy latest commit** after this branch is
   merged, or deploy the branch that contains these changes.
6. Confirm the build log shows the new env var is present.

If the frontend is later moved to another static host, set the same two
`VITE_*` variables there and rebuild.

## 5. Check the live site

1. Open `https://YOUR-SERVICE.onrender.com/docs`.
2. Open `https://enderek.org/map` and `https://enderek.org/` and confirm the
   browser network tab calls the new backend, not `enderk.onrender.com`.
3. Open `https://enderek.org/admin`, sign in, and recreate projects and news.
4. Submit a test volunteer form and confirm it appears in admin.
5. If translations stay in Arabic, use **Retranslate** in admin or call
   `POST /admin/retranslate`.

## Environment variables the owner must supply

Backend:

- `DATABASE_URL` — Neon (or other Postgres) connection string
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CORS_ORIGINS` — must include `https://enderek.org`

Frontend (build-time):

- `VITE_API_BASE_URL` — new backend URL
- `VITE_ADMIN_PASSWORD` — admin page password

Optional:

- `CLOUDINARY_FOLDER` (default `enderek-projects`)
- `TRANSLATION_EMAIL`

Never commit real values. Use `.env.example` and `backend/.env.example` as
templates.

## Local run

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
# SQLite works with the example DATABASE_URL. Add Cloudinary values to test uploads.
uvicorn app.main:app --reload --port 8000
pytest
```

```bash
cp .env.example .env.local
npm ci
npm run dev
```

## What cannot be recovered from this repository

- Project rows, news articles, volunteer applications, and translation fields
  that lived only in the old Render Postgres database
- Any Render disk contents
- Cloudinary files, unless the old Cloudinary account still exists

The public marketing pages, map outlines, and translations of UI strings are
in the frontend source and will still render. Map pins and news cards stay
empty until content is entered again in `/admin`.
