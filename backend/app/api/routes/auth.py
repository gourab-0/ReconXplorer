from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.schemas.user import UserOut, UserUpdate
from app.db.session import get_db
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Auth"])


def _local_user(user_payload: dict, db: Session) -> User:
    user = db.query(User).filter(User.id == user_payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="Application profile not found")
    return user


@router.get("/me", response_model=UserOut)
def me(
    user_payload: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return UserOut.model_validate(_local_user(user_payload, db))


@router.put("/me", response_model=UserOut)
def update_me(
    data: UserUpdate,
    user_payload: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = _local_user(user_payload, db)
    if data.full_name is not None:
        user.full_name = data.full_name.strip()
    if data.organization is not None:
        user.organization = data.organization.strip() or None

    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)
