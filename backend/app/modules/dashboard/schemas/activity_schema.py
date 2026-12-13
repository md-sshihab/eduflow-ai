from datetime import datetime, date
from pydantic import BaseModel


class ActivityItem(BaseModel):
    type: str
    title: str
    description: str
    timestamp: datetime | date


class ActivityResponse(BaseModel):
    data: list[ActivityItem]