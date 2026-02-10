from datetime import datetime
from sqlalchemy.dialects.postgresql import UUID, VARCHAR, FLOAT, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy import Column, ForeignKey
import uuid
from enum import Enum

from sqlalchemy import Enum as SQLEnum

from backend.app.database.core import Base

# Enums removed to fix conflict
# Status and Priority are now managed as strings

class Ticket(Base):
    __tablename__ = 'ticket'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    # Human readable ID (e.g. TCK-1234)
    readable_id = Column(VARCHAR, nullable=True) 
    # The summary/issue title
    title = Column(VARCHAR, nullable=True) 
    # Inferred category
    category = Column(VARCHAR, nullable=True)
    
    description = Column(VARCHAR, nullable=False)
    status = Column(VARCHAR, nullable=False, default="NEW")
    priority = Column(VARCHAR, nullable=False, default="Default")
    user_id = Column(UUID(as_uuid=True), ForeignKey('user.id'), nullable=True)
    created_at = Column(TIMESTAMP, nullable=False, default=datetime.now)

    user = relationship("User", back_populates="tickets")
