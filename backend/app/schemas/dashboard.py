from pydantic import BaseModel


class DashboardStatsResponse(BaseModel):
    total_candidates: int
    compliant: int
    expiring_soon: int
    expired: int
