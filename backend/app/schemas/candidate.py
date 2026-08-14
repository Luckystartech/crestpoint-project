from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr

ComplianceStatus = Literal["compliant", "action_required", "expired"]


class CandidateCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    role_applied_for: str


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    role_applied_for: Optional[str] = None


class CandidateResponse(BaseModel):
    id: str
    tenant_id: str
    name: str
    email: str
    phone: Optional[str] = None
    role_applied_for: str
    created_at: datetime
    compliance_status: Optional[ComplianceStatus] = "action_required"
    documents_count: Optional[int] = 0
    valid_documents_count: Optional[int] = 0

    model_config = {"from_attributes": True}
