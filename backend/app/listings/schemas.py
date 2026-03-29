from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from enum import Enum

from app.core import constants as const

from app.core.constants import PropertyType, PropertyStatus

class ListingUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    district: Optional[str] = Field(None, min_length=2, max_length=100)
    municipality: Optional[str] = Field(None, min_length=2, max_length=100)
    ward_number: Optional[str] = Field(None, min_length=1, max_length=20)
    property_type: Optional[PropertyType] = None
    bedrooms: Optional[int] = Field(None, ge=0)
    bathrooms: Optional[int] = Field(None, ge=0)
    car_spaces: Optional[int] = Field(None, ge=0)
    land_size_m2: Optional[float] = Field(None, gt=0)
    images: Optional[List[str]] = None
    status: Optional[PropertyStatus] = None

class ListingCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    district: str = Field(..., min_length=2, max_length=100)
    municipality: str = Field(..., min_length=2, max_length=100)
    ward_number: str = Field(..., min_length=1, max_length=20)
    property_type: PropertyType
    bedrooms: int = Field(..., ge=0, le=30)
    bathrooms: int = Field(..., ge=0, le=30)
    car_spaces: Optional[int] = Field(None, ge=0, le=20)
    land_size_m2: Optional[float] = Field(None, gt=0)
    images: Optional[List[str]] = None  # list of image URLs


class AgentPublic(BaseModel):
    id: UUID
    name: str
    phone: Optional[str] = None
    agency_name: Optional[str] = None
    avatar_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class ListingPublic(BaseModel):
    id: UUID
    title: str
    price: float
    district: str
    municipality: str
    ward_number: str
    property_type: str
    bedrooms: int
    bathrooms: int
    car_spaces: Optional[int] = None
    land_size_m2: Optional[float] = None
    status: str
    images: Optional[List[str]] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ListingWithAgent(ListingPublic):
    agent: Optional[AgentPublic] = None

class ListingAdmin(ListingWithAgent):
    internal_notes: Optional[str] = None

class ListingDetail(ListingWithAgent):
    description: Optional[str] = None

class ListingDetailAdmin(ListingDetail, ListingAdmin):
    pass

class PaginatedListings(BaseModel):
    items: List[ListingWithAgent]  # Service will handle switching to ListingAdmin
    next_cursor: Optional[str] = None
    total: int
