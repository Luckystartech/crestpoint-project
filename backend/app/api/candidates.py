from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_role
from app.core.database import get_db
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument
from app.models.user import User
from app.schemas.candidate import CandidateCreate, CandidateResponse, CandidateUpdate

router = APIRouter(prefix="/candidates", tags=["Candidates"])


def _to_candidate_response(candidate: Candidate) -> CandidateResponse:
    """Helper to transform a Candidate ORM object into CandidateResponse with computed compliance status."""
    docs = candidate.documents or []
    doc_count = len(docs)
    valid_count = sum(1 for d in docs if d.status in ("valid", "verified"))

    if doc_count == 0:
        compliance_status = "action_required"
    elif any(d.status in ("expired", "missing") for d in docs):
        compliance_status = "expired"
    elif any(d.status in ("expiring", "pending_review") for d in docs):
        compliance_status = "action_required"
    else:
        compliance_status = "compliant"

    return CandidateResponse(
        id=candidate.id,
        tenant_id=candidate.tenant_id,
        name=candidate.name,
        email=candidate.email,
        phone=candidate.phone,
        role_applied_for=candidate.role_applied_for,
        created_at=candidate.created_at,
        compliance_status=compliance_status,
        documents_count=doc_count,
        valid_documents_count=valid_count,
    )


@router.get(
    "",
    response_model=list[CandidateResponse],
    summary="List all candidates for the authenticated user's tenant",
)
def list_candidates(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    candidates = (
        db.query(Candidate)
        .filter(Candidate.tenant_id == current_user.tenant_id)
        .order_by(Candidate.created_at.desc())
        .all()
    )
    return [_to_candidate_response(c) for c in candidates]


@router.get(
    "/{candidate_id}",
    response_model=CandidateResponse,
    summary="Get a candidate by ID (strictly tenant-scoped)",
)
def get_candidate(
    candidate_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    candidate = (
        db.query(Candidate)
        .filter(
            Candidate.id == candidate_id,
            Candidate.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate not found",
        )
    return _to_candidate_response(candidate)


@router.post(
    "",
    response_model=CandidateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new candidate (recruiter or admin required)",
)
def create_candidate(
    payload: CandidateCreate,
    current_user: User = Depends(require_role("recruiter", "admin")),
    db: Session = Depends(get_db),
):
    # Check if candidate email already exists within this tenant
    existing = (
        db.query(Candidate)
        .filter(
            Candidate.tenant_id == current_user.tenant_id,
            Candidate.email == payload.email.lower(),
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A candidate with this email already exists in your agency",
        )

    candidate = Candidate(
        tenant_id=current_user.tenant_id,
        name=payload.name.strip(),
        email=payload.email.lower().strip(),
        phone=payload.phone.strip() if payload.phone else None,
        role_applied_for=payload.role_applied_for.strip(),
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)

    return _to_candidate_response(candidate)


@router.put(
    "/{candidate_id}",
    response_model=CandidateResponse,
    summary="Update candidate details (recruiter or admin required)",
)
def update_candidate(
    candidate_id: str,
    payload: CandidateUpdate,
    current_user: User = Depends(require_role("recruiter", "admin")),
    db: Session = Depends(get_db),
):
    candidate = (
        db.query(Candidate)
        .filter(
            Candidate.id == candidate_id,
            Candidate.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate not found",
        )

    if payload.email is not None:
        new_email = payload.email.lower().strip()
        if new_email != candidate.email:
            existing = (
                db.query(Candidate)
                .filter(
                    Candidate.tenant_id == current_user.tenant_id,
                    Candidate.email == new_email,
                    Candidate.id != candidate_id,
                )
                .first()
            )
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Another candidate with this email already exists",
                )
            candidate.email = new_email

    if payload.name is not None:
        candidate.name = payload.name.strip()
    if payload.phone is not None:
        candidate.phone = payload.phone.strip() if payload.phone else None
    if payload.role_applied_for is not None:
        candidate.role_applied_for = payload.role_applied_for.strip()

    db.commit()
    db.refresh(candidate)

    return _to_candidate_response(candidate)


@router.delete(
    "/{candidate_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a candidate (admin only)",
)
def delete_candidate(
    candidate_id: str,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    candidate = (
        db.query(Candidate)
        .filter(
            Candidate.id == candidate_id,
            Candidate.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate not found",
        )

    db.delete(candidate)
    db.commit()
    return None
