"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class BaseSchema(BaseModel):
    """Base schema with common fields"""
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ExampleRequest(BaseModel):
    """Example request schema"""
    name: str
    description: Optional[str] = None


class ExampleResponse(BaseSchema):
    """Example response schema"""
    name: str
    description: Optional[str] = None


class ErrorResponse(BaseModel):
    """Error response schema"""
    detail: str
    status_code: int
