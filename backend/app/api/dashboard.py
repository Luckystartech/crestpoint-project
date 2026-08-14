from datetime import date, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.database import get_db
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument
from app.models.user import User
from app.schemas.dashboard import DashboardStatsResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/stats",
    response_model=DashboardStatsResponse,
    summary="Get aggregated compliance statistics for caller's tenant",
)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = date.today()
    cutoff_date = today + timedelta(days=30)

    # All candidates for this tenant
    candidates = (
        db.query(Candidate)
        .filter(Candidate.tenant_id == current_user.tenant_id)
        .all()
    )

    # Count compliant candidates
    compliant_count = 0
    for cand in candidates:
        docs = cand.documents or []
        if docs and not any(d.status in ("expired", "missing", "expiring", "pending_review") for d in docs):
            compliant_count += 1

    # Expiring documents count (within next 30 days)
    expiring_soon_count = (
        db.query(ComplianceDocument)
        .filter(
            ComplianceDocument.tenant_id == current_user.tenant_id,
            ComplianceDocument.expiry_date.isnot(None),
            ComplianceDocument.expiry_date >= today,
            ComplianceDocument.expiry_date <= cutoff_date,
        )
        .count()
    )

    # Expired documents count
    expired_count = (
        db.query(ComplianceDocument)
        .filter(
            ComplianceDocument.tenant_id == current_user.tenant_id,
            (
                (ComplianceDocument.expiry_date.isnot(None) & (ComplianceDocument.expiry_date < today))
                | (ComplianceDocument.status == "expired")
            ),
        )
        .count()
    )

    return DashboardStatsResponse(
        total_candidates=len(candidates),
        compliant=compliant_count,
        expiring_soon=expiring_soon_count,
        expired=expired_count,
    )
