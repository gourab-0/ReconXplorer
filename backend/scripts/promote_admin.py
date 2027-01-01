"""Promote a verified, active user matching ADMIN_EMAIL to the admin role."""
import argparse
import sys
from pathlib import Path

from sqlalchemy import func

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings
from app.db.session import SessionLocal
from app.models.user import User


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email", help="Verified account email configured as ADMIN_EMAIL")
    args = parser.parse_args()
    email = args.email.strip().lower()

    if not settings.ADMIN_EMAIL or email != settings.ADMIN_EMAIL.strip().lower():
        parser.error("the email argument must match the configured ADMIN_EMAIL")

    db = SessionLocal()
    try:
        user = db.query(User).filter(func.lower(User.email) == email).first()
        if not user or not user.is_active or not user.is_verified:
            raise SystemExit("The account must exist, be verified, and be active before promotion.")

        user.is_admin = True
        db.commit()
        print("Verified admin account promoted.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
