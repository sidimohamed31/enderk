from __future__ import annotations

import re
from contextlib import asynccontextmanager

from fastapi import APIRouter, BackgroundTasks, Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from .config import get_settings
from .crud import (
    _bg_retranslate_all,
    _bg_translate_news,
    _bg_translate_project,
    create_news,
    create_project,
    create_volunteer,
    delete_news,
    delete_project,
    delete_volunteer,
    get_news_article,
    get_project,
    get_volunteer,
    list_news,
    list_projects,
    list_volunteers,
    update_news,
    update_project,
    update_volunteer_status,
)
from .schemas import StatusUpdate
from .db import SessionLocal, get_db, init_db, ping_db
from .storage import StorageError, StorageNotConfigured, cloudinary_ready

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="ENDEREK Projects API", version="1.0.0", lifespan=lifespan)
project_router = APIRouter()


class CollapseRepeatedSlashesMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            path = scope.get("path", "")
            collapsed = re.sub(r"/{2,}", "/", path)
            if collapsed and collapsed != path:
                scope = dict(scope)
                scope["path"] = collapsed
        await self.app(scope, receive, send)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list or ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(CollapseRepeatedSlashesMiddleware)


@app.exception_handler(StorageNotConfigured)
async def storage_not_configured_handler(_request: Request, exc: StorageNotConfigured):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(StorageError)
async def storage_error_handler(_request: Request, exc: StorageError):
    return JSONResponse(status_code=502, content={"detail": str(exc)})


def _present_uploads(files: list[UploadFile] | None) -> list[UploadFile]:
    return [item for item in (files or []) if item is not None and item.filename]


def _present_file(upload: UploadFile | None) -> UploadFile | None:
    if upload is None or not upload.filename:
        return None
    return upload


@app.get("/health")
def health():
    database_ok = ping_db()
    payload = {
        "status": "ok" if database_ok else "degraded",
        "database": database_ok,
        "cloudinary": cloudinary_ready(),
    }
    if not database_ok:
        return JSONResponse(status_code=503, content=payload)
    return payload


@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "ENDEREK API",
        "docs": "/docs",
        "health": "/health",
        "projects": "/projects",
    }


@project_router.get("/projects")
def get_projects(db: Session = Depends(get_db)):
    return {"projects": list_projects(db)}


@project_router.post("/projects", status_code=201)
def create_project_endpoint(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    region_id: str = Form(...),
    mouqataa: str | None = Form(None),
    category: str = Form(...),
    description: str = Form(...),
    impact: str = Form(""),
    project_date: str | None = Form(None),
    existing_media_json: str | None = Form(None),
    image_urls_json: str | None = Form(None),
    video_url: str | None = Form(None),
    image_files: list[UploadFile] = File(default_factory=list),
    video_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    image_urls = []
    if image_urls_json:
        import json

        try:
            parsed = json.loads(image_urls_json)
            if isinstance(parsed, list):
                image_urls = [str(item).strip() for item in parsed if str(item).strip()]
        except json.JSONDecodeError:
            image_urls = []

    result = create_project(
        db,
        title=title,
        region_id=region_id,
        mouqataa=mouqataa,
        category=category,
        description=description,
        impact=impact,
        project_date=project_date,
        existing_media_json=existing_media_json,
        image_files=_present_uploads(image_files),
        video_file=_present_file(video_file),
        image_urls=image_urls,
        video_url=video_url.strip() if video_url else None,
    )
    background_tasks.add_task(_bg_translate_project, SessionLocal, result.id)
    return result


@project_router.put("/projects/{project_id}")
def update_project_endpoint(
    project_id: str,
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    region_id: str = Form(...),
    mouqataa: str | None = Form(None),
    category: str = Form(...),
    description: str = Form(...),
    impact: str = Form(""),
    project_date: str | None = Form(None),
    existing_media_json: str | None = Form(None),
    image_urls_json: str | None = Form(None),
    video_url: str | None = Form(None),
    image_files: list[UploadFile] = File(default_factory=list),
    video_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    project = get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    image_urls = []
    if image_urls_json:
        import json

        try:
            parsed = json.loads(image_urls_json)
            if isinstance(parsed, list):
                image_urls = [str(item).strip() for item in parsed if str(item).strip()]
        except json.JSONDecodeError:
            image_urls = []

    result = update_project(
        db,
        project,
        title=title,
        region_id=region_id,
        mouqataa=mouqataa,
        category=category,
        description=description,
        impact=impact,
        project_date=project_date,
        existing_media_json=existing_media_json,
        image_files=_present_uploads(image_files),
        video_file=_present_file(video_file),
        image_urls=image_urls,
        video_url=video_url.strip() if video_url else None,
    )
    background_tasks.add_task(_bg_translate_project, SessionLocal, result.id)
    return result


@project_router.get("/admin/test-translation")
def admin_test_translation(text: str = "مرحبا", target: str = "fr"):
    import json, os, urllib.parse, urllib.request

    def _test_google():
        params = urllib.parse.urlencode({"client": "gtx", "sl": "ar", "tl": target, "dt": "t", "q": text})
        url = f"https://translate.googleapis.com/translate_a/single?{params}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                translated = "".join(c[0] for c in data[0] if c and c[0])
                return {"ok": translated != text, "result": translated}
        except Exception as e:
            return {"ok": False, "error": str(e)}

    def _test_mymemory():
        email = os.environ.get("TRANSLATION_EMAIL", "")
        params: dict = {"q": text, "langpair": f"ar|{target}"}
        if email:
            params["de"] = email
        url = f"https://api.mymemory.translated.net/get?{urllib.parse.urlencode(params)}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {
                    "ok": data.get("responseStatus") == 200 and not data.get("quotaFinished"),
                    "responseStatus": data.get("responseStatus"),
                    "quotaFinished": data.get("quotaFinished"),
                    "result": data.get("responseData", {}).get("translatedText"),
                    "email_configured": bool(email),
                }
        except Exception as e:
            return {"ok": False, "error": str(e), "email_configured": bool(email)}

    from .translation import translate_text
    final = translate_text(text, target)
    return {
        "text": text,
        "final_translation": final,
        "success": final != text,
        "google": _test_google(),
        "mymemory": _test_mymemory(),
    }


@project_router.post("/admin/retranslate", status_code=202)
def admin_retranslate_endpoint(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    from . import models as _models
    proj_count = db.query(_models.Project).count()
    news_count = db.query(_models.NewsArticle).count()
    background_tasks.add_task(_bg_retranslate_all, SessionLocal)
    return {"status": "queued", "untranslated_projects": proj_count, "untranslated_news": news_count}


@project_router.delete("/projects/{project_id}", status_code=204)
def delete_project_endpoint(project_id: str, db: Session = Depends(get_db)):
    project = get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    delete_project(db, project)
    return None


app.include_router(project_router)
app.include_router(project_router, prefix="/api")


news_router = APIRouter()


@news_router.get("/news")
def get_news(db: Session = Depends(get_db)):
    return {"news": list_news(db)}


@news_router.get("/news/{article_id}")
def get_news_article_endpoint(article_id: str, db: Session = Depends(get_db)):
    article = get_news_article(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="News article not found")
    return article


@news_router.post("/news", status_code=201)
def create_news_endpoint(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    excerpt: str = Form(""),
    body: str = Form(""),
    category: str = Form(""),
    published_at: str | None = Form(None),
    existing_media_json: str | None = Form(None),
    image_files: list[UploadFile] = File(default_factory=list),
    video_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    result = create_news(
        db,
        title=title,
        excerpt=excerpt,
        body=body,
        category=category,
        published_at=published_at,
        existing_media_json=existing_media_json,
        image_files=_present_uploads(image_files),
        video_file=_present_file(video_file),
    )
    background_tasks.add_task(_bg_translate_news, SessionLocal, result.id)
    return result


@news_router.put("/news/{article_id}")
def update_news_endpoint(
    article_id: str,
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    excerpt: str = Form(""),
    body: str = Form(""),
    category: str = Form(""),
    published_at: str | None = Form(None),
    existing_media_json: str | None = Form(None),
    image_files: list[UploadFile] = File(default_factory=list),
    video_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    article = get_news_article(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="News article not found")
    result = update_news(
        db,
        article,
        title=title,
        excerpt=excerpt,
        body=body,
        category=category,
        published_at=published_at,
        existing_media_json=existing_media_json,
        image_files=_present_uploads(image_files),
        video_file=_present_file(video_file),
    )
    background_tasks.add_task(_bg_translate_news, SessionLocal, result.id)
    return result


@news_router.delete("/news/{article_id}", status_code=204)
def delete_news_endpoint(article_id: str, db: Session = Depends(get_db)):
    article = get_news_article(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="News article not found")
    delete_news(db, article)
    return None


app.include_router(news_router)
app.include_router(news_router, prefix="/api")


volunteer_router = APIRouter()


@volunteer_router.post("/volunteers", status_code=201)
def create_volunteer_endpoint(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    region: str = Form(...),
    interest: str = Form(...),
    experience: str = Form(""),
    db: Session = Depends(get_db),
):
    return create_volunteer(
        db,
        name=name,
        email=email,
        phone=phone,
        region=region,
        interest=interest,
        experience=experience,
    )


@volunteer_router.get("/volunteers")
def list_volunteers_endpoint(db: Session = Depends(get_db)):
    return {"volunteers": list_volunteers(db)}


@volunteer_router.patch("/volunteers/{volunteer_id}/status")
def update_volunteer_status_endpoint(
    volunteer_id: str,
    body: StatusUpdate,
    db: Session = Depends(get_db),
):
    application = get_volunteer(db, volunteer_id)
    if not application:
        raise HTTPException(status_code=404, detail="Volunteer application not found")
    return update_volunteer_status(db, application, body.status)


@volunteer_router.delete("/volunteers/{volunteer_id}", status_code=204)
def delete_volunteer_endpoint(volunteer_id: str, db: Session = Depends(get_db)):
    application = get_volunteer(db, volunteer_id)
    if not application:
        raise HTTPException(status_code=404, detail="Volunteer application not found")
    delete_volunteer(db, application)
    return None


app.include_router(volunteer_router)
app.include_router(volunteer_router, prefix="/api")
