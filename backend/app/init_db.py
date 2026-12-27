"""Create or update the database schema.

Usage (from the backend/ directory):

    python -m app.init_db
"""

from .db import init_db, ping_db


def main() -> None:
    init_db()
    if not ping_db():
        raise SystemExit("Schema init finished, but the database did not respond to SELECT 1.")
    print("Database schema is ready.")


if __name__ == "__main__":
    main()
