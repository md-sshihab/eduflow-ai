from pydantic import BaseModel


class MonthlyRevenueItem(BaseModel):
    month: int
    revenue: float


class RevenueResponse(BaseModel):
    data: list[MonthlyRevenueItem]