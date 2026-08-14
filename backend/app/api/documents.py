from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_role
from app.core.database import get_db
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument
from app.models.user import User
from app.schemas.compliance_document import (
    DocumentCreate,
    DocumentResponse,
    DocumentStatusUpdate,
    ExpiringDocumentResponse,
)

router = APIRouter(tags=["Compliance Documents"])


@router.get(
    "/candidates/{candidate_id}/documents",
    response_model=list[DocumentResponse],
    summary="List all compliance documents for a candidate (tenant-scoped)",
)
def list_candidate_documents(
    candidate_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Verify candidate exists in caller's tenant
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

    documents = (
        db.query(ComplianceDocument)
        .filter(
            ComplianceDocument.candidate_id == candidate_id,
            ComplianceDocument.tenant_id == current_user.tenant_id,
        )
        .order_by(ComplianceDocument.created_at.desc())
        .all()
    )
    return documents


@router.post(
    "/candidates/{candidate_id}/documents",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a compliance document to a candidate (recruiter or admin required)",
)
def add_candidate_document(
    candidate_id: str,
    payload: DocumentCreate,
    current_user: User = Depends(require_role("recruiter", "admin")),
    db: Session = Depends(get_db),
):
    # Verify candidate exists in caller's tenant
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

    doc = ComplianceDocument(
        tenant_id=current_user.tenant_id,
        candidate_id=candidate_id,
        doc_type=payload.doc_type,
        reference=payload.reference,
        issue_date=payload.issue_date,
        expiry_date=payload.expiry_date,
        status=payload.status or "pending_review",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.patch(
    "/documents/{document_id}/status",
    response_model=DocumentResponse,
    summary="Update compliance document status (recruiter or admin required)",
)
def update_document_status(
    document_id: str,
    payload: DocumentStatusUpdate,
    current_user: User = Depends(require_role("recruiter", "admin")),
    db: Session = Depends(get_db),
):
    doc = (
        db.query(ComplianceDocument)
        .filter(
            ComplianceDocument.id == document_id,
            ComplianceDocument.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    doc.status = payload.status
    db.commit()
    db.refresh(doc)
    return doc


@router.get(
    "/documents/expiring",
    response_model=list[ExpiringDocumentResponse],
    summary="Business Logic: List documents expiring within the next 30 days for caller's tenant",
)
def get_expiring_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = date.today()
    cutoff_date = today + timedelta(days=30)

    # Filter documents for current tenant with expiry_date between today and today + 30 days
    expiring_docs = (
        db.query(ComplianceDocument)
        .join(Candidate, ComplianceDocument.candidate_id == Candidate.id)
        .filter(
            ComplianceDocument.tenant_id == current_user.tenant_id,
            ComplianceDocument.expiry_date.isnot(None),
            ComplianceDocument.expiry_date >= today,
            ComplianceDocument.expiry_date <= cutoff_date,
        )
        .order_by(ComplianceDocument.expiry_date.asc())
        .all()
    )

    result = []
    for doc in expiring_docs:
        days_remaining = (doc.expiry_date - today).days if doc.expiry_date else 0
        result.append(
            ExpiringDocumentResponse(
                id=doc.id,
                tenant_id=doc.tenant_id,
                candidate_id=doc.candidate_id,
                doc_type=doc.doc_type,
                reference=doc.reference,
                issue_date=doc.issue_date,
                expiry_date=doc.expiry_date,
                status=doc.status,  # type: ignore
                created_at=doc.created_at,
                candidate_name=doc.candidate.name if doc.candidate else "Unknown",
                candidate_role=doc.candidate.role_applied_for if doc.candidate else "Unknown",
                days_remaining=days_remaining,
            )
        )

    return result
