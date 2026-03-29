import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy import (
    Column, UUID, String, Boolean, DateTime, ForeignKey, 
    Numeric, SmallInteger, Text, Index, func, Computed
)
from sqlalchemy.dialects.postgresql import ARRAY, TSVECTOR
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class Agent(Base):
    __tablename__ = "agents"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    phone: Mapped[Optional[str]] = mapped_column(String(30))
    agency_name: Mapped[Optional[str]] = mapped_column(String(120))
    avatar_url: Mapped[Optional[str]] = mapped_column(Text)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    properties: Mapped[List["Property"]] = relationship("Property", back_populates="agent")

class Property(Base):
    __tablename__ = "properties"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("agents.id", ondelete="SET NULL"))
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    price: Mapped[float] = mapped_column(Numeric(14, 2), nullable=False)
    district: Mapped[str] = mapped_column(String(100), nullable=False)
    municipality: Mapped[str] = mapped_column(String(100), nullable=False)
    ward_number: Mapped[str] = mapped_column(String(20), nullable=False)
    property_type: Mapped[str] = mapped_column(String(30), nullable=False)
    bedrooms: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    bathrooms: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    car_spaces: Mapped[Optional[int]] = mapped_column(SmallInteger)
    land_size_m2: Mapped[Optional[float]] = mapped_column(Numeric(10, 2))
    internal_notes: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active")
    images: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text))
    
    # search_vector will be managed via trigger for efficiency as per requirements
    search_vector = mapped_column(TSVECTOR)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    agent: Mapped["Agent"] = relationship("Agent", back_populates="properties")

# Indexes
Index("idx_properties_price", Property.price)
Index("idx_properties_district", Property.district)
Index("idx_properties_type", Property.property_type)
Index("idx_properties_beds_baths", Property.bedrooms, Property.bathrooms)
Index("idx_properties_status", Property.status)
Index("idx_properties_agent_id", Property.agent_id)
Index("idx_properties_search_vector", Property.search_vector, postgresql_using="gin")
Index("idx_properties_created_at", Property.created_at.desc())
