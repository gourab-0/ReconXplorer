from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.db.session import get_db
from app.models.target import Target
from app.models.project import Project
from app.dependencies import get_current_user
from app.api.schemas.target import TargetCreate, TargetOut
from app.core.scan_scope import is_scan_target_allowed
from app.services.audit_service import log_user_action

router = APIRouter(
    prefix="/projects/{project_id}/targets",
    tags=["Targets"],
)


# ---------------- CREATE TARGET ----------------
@router.post(
    "",
    response_model=TargetOut,
    status_code=status.HTTP_201_CREATED,
)
def create_target(
    request: Request,
    project_id: UUID,
    data: TargetCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    # 🔒 Ensure project belongs to user
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == user["sub"],
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not is_scan_target_allowed(data.value):
        log_user_action(
            db,
            user["sub"],
            "TARGET_BLOCKED_SCOPE",
            target=data.value,
            ip_address=request.client.host if request.client else "unknown",
        )
        raise HTTPException(
            status_code=403,
            detail="Target is outside the approved public scan scope.",
        )

    target = Target(
        project_id=project.id,
        value=data.value,
    )

    db.add(target)
    db.commit()
    db.refresh(target)
    return target


# ---------------- LIST TARGETS ----------------
@router.get(
    "",
    response_model=List[TargetOut],
)
def list_targets(
    project_id: UUID,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    # 🔒 Verify ownership
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.user_id == user["sub"],
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return db.query(Target).filter(
        Target.project_id == project.id
    ).all()


@router.delete("/{target_id}", status_code=status.HTTP_204_NO_CONTENT)
def disable_target(
    request: Request,
    project_id: UUID,
    target_id: UUID,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    target = (
        db.query(Target)
        .join(Project)
        .filter(
            Target.id == target_id,
            Target.project_id == project_id,
            Project.user_id == user["sub"],
        )
        .first()
    )
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")

    target.is_active = False
    db.commit()
    log_user_action(
        db,
        user["sub"],
        "TARGET_DISABLED",
        target=target.value,
        ip_address=request.client.host if request.client else "unknown",
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
