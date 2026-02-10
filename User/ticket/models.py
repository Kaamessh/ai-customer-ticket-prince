from pydantic import BaseModel, ConfigDict
import uuid
from datetime import datetime

class Ticket(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID | None = None
    description: str
    status: str | None = None
    priority: str | None = None
    user_id: uuid.UUID
    created_at: datetime | None = None

class TicketCreate(BaseModel):
    description: str

class TicketUpdate(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    description: str | None = None
    status: str | None = None
    priority: str | None = None

class TicketStatusUpdate(BaseModel):
    id: uuid.UUID
    status: str
