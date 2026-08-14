import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, Date, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from app.core.database import Base


class ComplianceDocument(Base):
    __tablename__ = "compliance_documents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String(36), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    candidate_id = Column(String(36), ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False, index=True)
    doc_type = Column(String(100), nullable=False)  # RIGHT_TO_WORK, DBS_CHECK, NMC_PIN, MANDATORY_TRAINING
    reference = Column(String(100), nullable=True)
    issue_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True, index=True)
    status = Column(
        String(50),
        nullable=False,
        default="pending_review",
    )  # 'valid', 'expiring', 'expired', 'missing', 'pending_review', 'verified'
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    candidate = relationship("Candidate", back_populates="documents")
    tenant = relationship("Tenant", back_populates="documents")
