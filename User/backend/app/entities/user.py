from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy import Column, ForeignKey
import uuid
from sqlalchemy.dialects.postgresql import UUID, VARCHAR, FLOAT
from sqlalchemy import Enum as SQLEnum
from enum import Enum

from backend.app.database.core import Base

class UserRole(str, Enum):
    USER = "USER"
    AGENT = "AGENT"

class User(Base):
    __tablename__ = 'user'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(VARCHAR, nullable=False)
    email = Column(VARCHAR, unique=True, nullable=False)
    password = Column(VARCHAR, nullable=False)
    phone = Column(VARCHAR, nullable=False)
    role = Column(SQLEnum(UserRole, name="user_role_enum", native_enum=True), default=UserRole.USER, nullable=False)

    tickets = relationship('Ticket', back_populates='user')
    conversations = relationship('Conversation', back_populates='user')
