from uuid import UUID

from fastapi import Depends, Request, HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.services.supabase_auth import get_supabase_user


def _sync_local_user(db: Session, identity: dict) -> User:
    """Link a verified Supabase identity to the app profile, or provision one."""
    try:
        supabase_user_id = UUID(identity["id"])
    except (KeyError, TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid Supabase user identity")

    email = identity.get("email")
    if not isinstance(email, str) or not email.strip():
        raise HTTPException(status_code=401, detail="Supabase account has no email address")
    email = email.strip().lower()

    user = db.query(User).filter(User.supabase_user_id == supabase_user_id).first()
    if user is None:
        user = db.query(User).filter(func.lower(User.email) == email).first()
        if user and user.supabase_user_id not in (None, supabase_user_id):
            raise HTTPException(status_code=409, detail="This email is linked to another Supabase account")

    if user is None:
        metadata = identity.get("user_metadata") or {}
        name = metadata.get("full_name") or metadata.get("name") or email.split("@", 1)[0]
        user = User(
            supabase_user_id=supabase_user_id,
            email=email,
            full_name=str(name).strip() or email.split("@", 1)[0],
            organization=metadata.get("organization"),
            password_hash=None,
            is_admin=False,
            is_active=True,
            is_verified=True,
        )
        db.add(user)
    else:
        user.supabase_user_id = supabase_user_id
        user.email = email
        user.is_verified = True

    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        # A parallel first request may have provisioned this same identity.
        user = db.query(User).filter(User.supabase_user_id == supabase_user_id).first()
        if user is None:
            raise HTTPException(status_code=409, detail="Could not link the Supabase account")
    return user

def get_current_user(request: Request, db: Session = Depends(get_db)):
    authorization = request.headers.get("Authorization", "")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )

    identity = get_supabase_user(token.strip())
    if not identity.get("email_confirmed_at") and not identity.get("confirmed_at"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Confirm your email with Supabase before signing in",
        )

    user = _sync_local_user(db, identity)
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled",
        )

    # Preserve the local profile id contract consumed by the existing API routes.
    return {"sub": str(user.id), "email": user.email, "supabase_sub": str(user.supabase_user_id)}
