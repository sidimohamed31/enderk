import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_reports_database(client):
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["database"] is True
    assert payload["cloudinary"] is False


def test_root_and_list_shapes(client):
    assert client.get("/").status_code == 200
    assert "projects" in client.get("/projects").json()
    assert "news" in client.get("/news").json()
    assert "volunteers" in client.get("/volunteers").json()
    assert "projects" in client.get("/api/projects").json()


def test_create_project_with_image_url(client):
    response = client.post(
        "/projects",
        data={
            "title": "بئر تجريبي",
            "region_id": "nouakchott",
            "category": "ماء",
            "description": "وصف المشروع",
            "image_urls_json": '["https://example.com/well.jpg"]',
        },
    )
    assert response.status_code == 201, response.text
    payload = response.json()
    assert payload["title"] == "بئر تجريبي"
    assert payload["images"] == ["https://example.com/well.jpg"]

    listed = client.get("/projects").json()["projects"]
    assert len(listed) == 1
    assert listed[0]["id"] == payload["id"]


def test_create_news_and_fetch(client):
    created = client.post(
        "/news",
        data={
            "title": "خبر",
            "excerpt": "مقتطف",
            "body": "النص",
            "category": "تقرير",
        },
    )
    assert created.status_code == 201, created.text
    article_id = created.json()["id"]

    fetched = client.get(f"/news/{article_id}")
    assert fetched.status_code == 200
    assert fetched.json()["title"] == "خبر"


def test_volunteer_round_trip(client):
    created = client.post(
        "/volunteers",
        data={
            "name": "Amina",
            "email": "amina@example.com",
            "phone": "22200000",
            "region": "Nouakchott",
            "interest": "reforestation",
        },
    )
    assert created.status_code == 201, created.text
    volunteer_id = created.json()["id"]

    listed = client.get("/volunteers").json()["volunteers"]
    assert any(item["id"] == volunteer_id for item in listed)

    patched = client.patch(f"/volunteers/{volunteer_id}/status", json={"status": "contacted"})
    assert patched.status_code == 200
    assert patched.json()["status"] == "contacted"


def test_file_upload_without_cloudinary_returns_503(client):
    response = client.post(
        "/projects",
        data={
            "title": "Upload",
            "region_id": "nouakchott",
            "category": "ماء",
            "description": "وصف",
        },
        files={"image_files": ("tiny.png", b"\x89PNG\r\n\x1a\n", "image/png")},
    )
    assert response.status_code == 503
    assert "Cloudinary is not configured" in response.json()["detail"]


def test_cors_allows_production_origin(client):
    response = client.options(
        "/projects",
        headers={
            "Origin": "https://enderek.org",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "https://enderek.org"


def test_retranslate_endpoint(client):
    response = client.post("/admin/retranslate")
    assert response.status_code == 202
    payload = response.json()
    assert payload["status"] == "queued"
