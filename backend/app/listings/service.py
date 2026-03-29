from typing import Optional, List, Tuple
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from app.listings.repository import ListingRepository
from app.listings.schemas import (
    ListingPublic, ListingAdmin, ListingDetail, ListingDetailAdmin, 
    PaginatedListings, ListingCreate, ListingUpdate
)
from app.db.models import Property
from app.core import constants as const

class ListingService:
    def __init__(self, db: AsyncSession):
        self.repository = ListingRepository(db)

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
        limit: int = 12,
        is_admin: bool = False
    ) -> PaginatedListings:
        
        items, next_cursor, total = await self.repository.get_listings(
            district=district,
            price_min=price_min,
            price_max=price_max,
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            property_type=property_type,
            keyword=keyword,
            cursor=cursor,
            limit=limit
        )
        
        # Role-aware item selection
        if is_admin:
            processed_items = [ListingAdmin.model_validate(item) for item in items]
        else:
            processed_items = [ListingPublic.model_validate(item) for item in items]
            
        return PaginatedListings(
            items=processed_items,
            next_cursor=next_cursor,
            total=total
        )

    async def get_listing_detail(
        self, 
        listing_id: UUID, 
        is_admin: bool = False
    ) -> Optional[ListingDetail | ListingDetailAdmin]:
        
        item = await self.repository.get_listing_by_id(listing_id)
        if not item:
            return None
            
        if is_admin:
            return ListingDetailAdmin.model_validate(item)
        else:
            return ListingDetail.model_validate(item)

    async def create_listing(self, data: ListingCreate, agent_id: UUID) -> ListingPublic:
        new_property = Property(
            agent_id=agent_id,
            title=data.title,
            description=data.description,
            price=data.price,
            district=data.district,
            municipality=data.municipality,
            ward_number=data.ward_number,
            property_type=data.property_type.value,
            bedrooms=data.bedrooms,
            bathrooms=data.bathrooms,
            car_spaces=data.car_spaces,
            land_size_m2=data.land_size_m2,
            images=data.images or [],
            status=const.PropertyStatus.ACTIVE.value,
        )
        
        # Create record
        created_obj = await self.repository.create(new_property)
        return ListingPublic.model_validate(created_obj)

    async def update_listing(self, listing_id: UUID, data: ListingUpdate, agent_id: UUID, is_admin: bool = False) -> ListingPublic:
        property_obj = await self.repository.get_listing_by_id(listing_id)
        if not property_obj:
            return None # Router will handle 404
            
        # Business logic: authorization check
        if str(property_obj.agent_id) != str(agent_id) and not is_admin:
            raise PermissionError("Not authorized to edit this listing")
            
        update_data = data.model_dump(exclude_unset=True)
        if "property_type" in update_data and update_data["property_type"]:
            update_data["property_type"] = update_data["property_type"].value
        if "status" in update_data and update_data["status"]:
            update_data["status"] = update_data["status"].value
            
        updated_obj = await self.repository.update(property_obj, update_data)
        return ListingPublic.model_validate(updated_obj)

    async def delete_listing(self, listing_id: UUID, agent_id: UUID, is_admin: bool = False) -> bool:
        property_obj = await self.repository.get_listing_by_id(listing_id)
        if not property_obj:
            return False
            
        if str(property_obj.agent_id) != str(agent_id) and not is_admin:
            raise PermissionError("Not authorized to delete this listing")
            
        await self.repository.delete(property_obj)
        return True
