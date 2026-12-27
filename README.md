# Enderek

Project map and public site for ONG ENDEREK.

## Stack

- Frontend: React + Vite
- Backend: FastAPI
- Database: Postgres (SQLite is supported for local development)
- File storage: Cloudinary

## Deployment

See [DEPLOY.md](./DEPLOY.md) for free hosting on Render + Neon, including the
steps to recreate the database and point the live site at the new API.

The previous Render Postgres database expired with the free 30-day limit. There
is no dump of projects, news, or volunteer applications in this repository.

## Local development

```bash
# Backend
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend (another terminal, from the repo root)
cp .env.example .env.local
npm ci
npm run dev
```

The API creates its tables on startup. You can also run `python -m app.init_db`
from `backend/`.
