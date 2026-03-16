"""
MongoDB Document Models
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class Patient(BaseModel):
    """Patient document model"""
    id: Optional[int] = Field(default=None, alias="_id")
    name: str
    age: int
    gender: str
    device_id: str
    nationality: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Soft-delete fields
    is_deleted: bool = False
    deleted_at: Optional[datetime] = None
    
    # Temperature history - rolling two readings
    temperature: Optional[float] = None  # Previous reading (baseline)
    new_temperature: Optional[float] = None  # Most recent reading
    last_temp_timestamp: Optional[datetime] = None
    
    class Config:
        populate_by_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }


class TemperatureLog(BaseModel):
    """Temperature log document model"""
    id: Optional[int] = Field(default=None, alias="_id")
    device_id: str
    patient_id: Optional[int] = None
    patient_name: Optional[str] = None
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None
    temperature: float
    unit: str = "C"
    timestamp: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }


class Device(BaseModel):
    """Device document model"""
    id: Optional[int] = Field(default=None, alias="_id")
    device_id: str
    name: Optional[str] = None
    status: str = "active"
    last_seen: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }


# For backward compatibility, create mock classes
# These are not used but kept for import compatibility
class Base:
    """Mock base class for backward compatibility"""
    pass


class Session:
    """Mock session class for backward compatibility"""
    pass
