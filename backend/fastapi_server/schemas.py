"""
Pydantic schemas for request/response validation
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


# Patient schemas
class PatientBase(BaseModel):
    """Base patient schema"""
    name: str = Field(..., min_length=1, max_length=255)
    age: int = Field(..., ge=0, le=150)
    gender: str = Field(..., min_length=1, max_length=50)
    device_id: str = Field(..., min_length=1, max_length=100)
    nationality: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=500)
    medical_notes: Optional[str] = Field(None, max_length=1000)


class PatientCreate(PatientBase):
    """Schema for creating a patient"""
    pass


class PatientResponse(PatientBase):
    """Schema for patient response"""
    id: str  # MongoDB ObjectId as string
    nationality: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    is_deleted: bool = False
    deleted_at: Optional[datetime] = None
    # Temperature history fields
    temperature: Optional[float] = None  # Previous reading (baseline)
    new_temperature: Optional[float] = None  # Most recent reading
    last_temp_timestamp: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class PatientDeleteResponse(BaseModel):
    """Schema for patient delete response"""
    id: str  # MongoDB ObjectId as string
    name: str
    message: str
    deleted_at: datetime
    
    class Config:
        from_attributes = True


# Temperature schemas
class TemperatureBase(BaseModel):
    """Base temperature schema"""
    device_id: str = Field(..., min_length=1, max_length=100)
    temperature: Optional[float] = Field(None, ge=20.0, le=100.0)  # Extended range for high temperature detection
    unit: str = Field(default="C", max_length=10)


class TemperatureCreate(TemperatureBase):
    """Schema for creating temperature log"""
    patient_name: Optional[str] = None
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None
    timestamp: Optional[datetime] = None


class TemperatureResponse(TemperatureBase):
    """Schema for temperature response"""
    id: str  # MongoDB ObjectId as string
    patient_id: Optional[str] = None  # MongoDB ObjectId as string
    patient_name: Optional[str] = None
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None
    timestamp: Optional[datetime] = None
    created_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Device schemas
class DeviceBase(BaseModel):
    """Base device schema"""
    device_id: str = Field(..., min_length=1, max_length=100)
    name: Optional[str] = None


class DeviceResponse(DeviceBase):
    """Schema for device response"""
    id: str  # MongoDB ObjectId as string
    status: str
    last_seen: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True


# History response
class TemperatureHistoryResponse(BaseModel):
    """Schema for temperature history response"""
    total: int
    items: list[TemperatureResponse]


# Temperature comparison response
class TemperatureComparisonResponse(BaseModel):
    """Schema for temperature comparison response"""
    temperature: Optional[float] = None  # Previous reading (baseline)
    new_temperature: Optional[float] = None  # Most recent reading
    difference: Optional[float] = None  # Difference between readings
    trend: Optional[str] = None  # "increased", "decreased", "stable", or "N/A"
    
    class Config:
        from_attributes = True
