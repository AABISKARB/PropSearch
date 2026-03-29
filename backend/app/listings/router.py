from typing import Optional, List
from uuid import UUID
import uuid
import os
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.dependencies import get_optional_current_user, get_current_user
from app.auth.schemas import TokenPayload
from app.listings.service import ListingService
from app.listings.schemas import (
    PaginatedListings, ListingDetail, ListingDetailAdmin, ListingCreate, ListingUpdate,
    ListingPublic, ListingWithAgent
)
from app.core import constants as const
from app.config import settings

router = APIRouter(prefix="/listings", tags=["listings"])

@router.post("/upload-image", status_code=status.HTTP_201_CREATED)
async def upload_image(
    file: UploadFile = File(...),
    current_user: TokenPayload = Depends(get_current_user)
):
    """Upload an image file and return its URL. Requires authentication."""
    # Ensure uploads directory exists
    os.makedirs("uploads", exist_ok=True)
    
    # Generate unique filename securely
    file_ext = os.path.splitext(file.filename)[1] if file.filename else ""
    # sanitize extension or just use a default image type
    if file_ext.lower() not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(status_code=400, detail="Invalid image format; must be jpg, png, webp, or gif")
        
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    file_location = os.path.join("uploads", unique_filename)
    
    async with aiofiles.open(file_location, 'wb') as out_file:
        while content := await file.read(1024 * 1024):  # async read chunk
            await out_file.write(content)
            
    # Return the direct URL if it's served by the backend
    return {"url": f"{settings.API_BASE_URL}/uploads/{unique_filename}"}


@router.post("", response_model=ListingPublic, status_code=status.HTTP_201_CREATED)
async def create_listing(
    data: ListingCreate,
    db: AsyncSession = Depends(get_db),
    current_user: TokenPayload = Depends(get_current_user)
):
    """Create a property listing. Requires authentication."""
    service = ListingService(db)
    return await service.create_listing(data, current_user.sub)

@router.get("", response_model=PaginatedListings)
async def get_listings(
    district: Optional[str] = Query(None),
    price_min: Optional[float] = Query(None),
    price_max: Optional[float] = Query(None),
    bedrooms: Optional[int] = Query(None),
    bathrooms: Optional[int] = Query(None),
    property_type: Optional[str] = Query(None),
    keyword: Optional[str] = Query(None),
    cursor: Optional[str] = Query(None),
    limit: int = Query(const.DEFAULT_PAGINATION_LIMIT, le=const.MAX_PAGINATION_LIMIT),
    db: AsyncSession = Depends(get_db),
    current_user: Optional[TokenPayload] = Depends(get_optional_current_user)
):
    service = ListingService(db)
    is_admin = current_user.is_admin if current_user else False
    
    return await service.get_listings(
        district=district,
        price_min=price_min,
        price_max=price_max,
        bedrooms=bedrooms,
        bathrooms=bathrooms,
        property_type=property_type,
        keyword=keyword,
        cursor=cursor,
        limit=limit,
        is_admin=is_admin
    )

@router.get("/{id}", response_model=ListingDetail | ListingDetailAdmin)
async def get_listing(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[TokenPayload] = Depends(get_optional_current_user)
):
    service = ListingService(db)
    is_admin = current_user.is_admin if current_user else False
    
    listing = await service.get_listing_detail(id, is_admin=is_admin)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found"
        )
    return listing

@router.put("/{listing_id}", response_model=ListingPublic)
async def update_listing(
    listing_id: UUID,
    data: ListingUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: TokenPayload = Depends(get_current_user)
):
    """Update a property listing. Only the owner agent can update."""
    service = ListingService(db)
    try:
        updated_listing = await service.update_listing(
            listing_id, data, current_user.sub, is_admin=current_user.is_admin
        )
        if not updated_listing:
            raise HTTPException(status_code=404, detail="Listing not found")
        return updated_listing
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))

@router.delete("/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_listing(
    listing_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: TokenPayload = Depends(get_current_user)
):
    """Delete a property listing. Only the owner agent can delete."""
    service = ListingService(db)
    try:
        success = await service.delete_listing(
            listing_id, current_user.sub, is_admin=current_user.is_admin
        )
        if not success:
            raise HTTPException(status_code=404, detail="Listing not found")
        return None
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
