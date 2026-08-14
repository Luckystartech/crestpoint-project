from fastapi import APIRouter

from app.api.auth import router as auth_router
from app.api.candidates import router as candidates_router
from app.api.documents import router as documents_router
from app.api.dashboard import router as dashboard_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(candidates_router)
api_router.include_router(documents_router)
api_router.include_router(dashboard_router)
