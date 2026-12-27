import os
from pathlib import Path

TEST_DB = Path("/tmp/enderek-pytest.db")
if TEST_DB.exists():
    TEST_DB.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"
os.environ["CLOUDINARY_CLOUD_NAME"] = ""
os.environ["CLOUDINARY_API_KEY"] = ""
os.environ["CLOUDINARY_API_SECRET"] = ""
os.environ["CORS_ORIGINS"] = "http://localhost:5173,https://enderek.org"
