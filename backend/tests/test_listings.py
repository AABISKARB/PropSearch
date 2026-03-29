import pytest
from httpx import AsyncClient
from uuid import uuid4

@pytest.mark.asyncio
async def test_get_listings_empty(client: AsyncClient):
    response = await client.get("/listings")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert data["total"] == 0

@pytest.mark.asyncio
async def test_get_listings_with_filters(client: AsyncClient):
    # Tests endpoint with filter params
    response = await client.get("/listings", params={"district": "Kathmandu", "price_max": 500000})
    assert response.status_code == 200
    assert "items" in response.json()

@pytest.mark.asyncio
async def test_get_non_existent_listing(client: AsyncClient):
    random_id = str(uuid4())
    response = await client.get(f"/listings/{random_id}")
    assert response.status_code == 404
