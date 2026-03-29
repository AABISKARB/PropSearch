import base64
from datetime import datetime
from typing import Optional, List, Tuple, Any
import uuid
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.db.models import Property, Agent
from app.listings.schemas import PropertyType, PropertyStatus

class ListingRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _encode_cursor(self, dt: datetime, uid: uuid.UUID) -> str:
        s = f"{dt.isoformat()}|{uid}"
        return base64.b64encode(s.encode()).decode()

    def _decode_cursor(self, cursor: str) -> Optional[Tuple[datetime, uuid.UUID]]:
        try:
            s = base64.b64decode(cursor.encode()).decode()
            dt_str, uid_str = s.split("|")
            return datetime.fromisoformat(dt_str), uuid.UUID(uid_str)
        except Exception:
            return None

    async def get_listings(
        self,
        district: Optional[str] = None,
        price_min: Optional[float] = None,
        price_max: Optional[float] = None,
        bedrooms: Optional[int] = None,
        bathrooms: Optional[int] = None,
        property_type: Optional[str] = None,
        keyword: Optional[str] = None,
        cursor: Optional[str] = None,
        limit: int = 10
    ) -> Tuple[List[Property], Optional[str], int]:
        
        query = select(Property).options(selectinload(Property.agent))
        count_query = select(func.count()).select_from(Property)
        
        filters = []
        if district:
            filters.append(Property.district.ilike(f"%{district}%"))
        if price_min is not None:
            filters.append(Property.price >= price_min)
        if price_max is not None:
            filters.append(Property.price <= price_max)
        if bedrooms is not None:
            filters.append(Property.bedrooms == bedrooms)
        if bathrooms is not None:
            filters.append(Property.bathrooms == bathrooms)
        if property_type:
            filters.append(Property.property_type == property_type)
        if keyword:
            filters.append(
                or_(
                    Property.title.ilike(f"%{keyword}%"),
                    Property.description.ilike(f"%{keyword}%"),
                    Property.district.ilike(f"%{keyword}%")
                )
            )
            
        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))
            
        # Get total count
        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        # Pagination logic
        if cursor:
            decoded = self._decode_cursor(cursor)
            if decoded:
                cursor_dt, cursor_id = decoded
                query = query.where(
                    or_(
                        Property.created_at < cursor_dt,
                        and_(Property.created_at == cursor_dt, Property.id < cursor_id)
                    )
                )

        # Sort and limit
        query = query.order_by(desc(Property.created_at), desc(Property.id)).limit(limit + 1)
        
        result = await self.db.execute(query)
        items = list(result.scalars().all())

        next_cursor = None
        if len(items) > limit:
            last_item = items[limit - 1]
            next_cursor = self._encode_cursor(last_item.created_at, last_item.id)
            items = items[:limit]
            
        return items, next_cursor, total

    async def get_listing_by_id(self, listing_id: uuid.UUID) -> Optional[Property]:
        query = (
            select(Property)
            .where(Property.id == listing_id)
            .options(selectinload(Property.agent))
            .execution_options(populate_existing=True)
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create(self, obj_in: Property) -> Property:
        self.db.add(obj_in)
        await self.db.commit()
        await self.db.refresh(obj_in)
        return obj_in

    async def update(self, db_obj: Property, obj_in: dict) -> Property:
        for field in obj_in:
            if hasattr(db_obj, field):
                setattr(db_obj, field, obj_in[field])
        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def delete(self, db_obj: Property) -> None:
        await self.db.delete(db_obj)
        await self.db.commit()
