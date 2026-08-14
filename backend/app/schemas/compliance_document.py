from datetime import date, datetime
from typing import Literal, Optional
from pydantic import BaseModel

DocumentStatus = Literal[
    "valid", "expiring", "expired", "missing", "pending_review", "verified"
]


class DocumentCreate(BaseModel):
    doc_type: str
    reference: Optional[str] = None
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: Optional[DocumentStatus] = "pending_review"


class DocumentStatusUpdate(BaseModel):
    status: DocumentStatus


class DocumentResponse(BaseModel):
    id: str
    tenant_id: str
    candidate_id: str
    doc_type: str
    reference: Optional[str] = None
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: DocumentStatus
    created_at: datetime

    model_config = {"from_attributes": True}


class ExpiringDocumentResponse(BaseModel):
    id: str
    tenant_id: str
    candidate_id: str
    doc_type: str
    reference: Optional[str] = None
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: DocumentStatus
    created_at: datetime
    candidate_name: str
    candidate_role: str
    days_remaining: int

    model_config = {"from_attributes": True}
