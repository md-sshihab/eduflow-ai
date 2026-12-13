from pydantic import BaseModel


class DashboardStatsResponse(BaseModel):
    total_students: int
    total_teachers: int
    total_courses: int
    total_batches: int
    
    
class DashboardTodaySummaryResponse(BaseModel):
    present_students: int
    upcoming_classes: int