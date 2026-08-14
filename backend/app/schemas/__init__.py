from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    UserResponse,
    TokenPayload,
)
from app.schemas.candidate import (
    CandidateCreate,
    CandidateUpdate,
    CandidateResponse,
)
from app.schemas.compliance_document import (
    DocumentCreate,
    DocumentStatusUpdate,
    DocumentResponse,
    ExpiringDocumentResponse,
    DocumentStatus,
)
from app.schemas.dashboard import DashboardStatsResponse

__all__ = [
    "LoginRequest",
    "LoginResponse",
    "UserResponse",
    "TokenPayload",
    "CandidateCreate",
    "CandidateUpdate",
    "CandidateResponse",
    "DocumentCreate",
    "DocumentStatusUpdate",
    "DocumentResponse",
    "ExpiringDocumentResponse",
    "DocumentStatus",
    "DashboardStatsResponse",
]
