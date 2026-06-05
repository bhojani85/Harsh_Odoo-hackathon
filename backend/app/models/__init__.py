"""
Database models module
"""
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class BaseModel(Base):
    """Base model with common fields"""
    __abstract__ = True
    
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# Example model - replace with your actual models
class Example(BaseModel):
    """Example database model"""
    __tablename__ = "examples"
    
    name = Column(String(255), nullable=False)
    description = Column(String(1000), nullable=True)
