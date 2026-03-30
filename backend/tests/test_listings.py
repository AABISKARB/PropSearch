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
async def test_get_listings_with_filters(auth_client: AsyncClient):
    # 1. Create a listing in Pokhara
    payload = {
        "title": "Lake House in Pokhara",
        "description": "Stunning view of Phewa Lake",
        "price": 12000000,
        "district": "Kaski",
        "municipality": "Pokhara Metropolitan",
        "ward_number": "6",
        "property_type": "house",
        "bedrooms": 3,
        "bathrooms": 2
    }
    await auth_client.post("/listings", json=payload)
    
    # 2. Filter for Kathmandu (should be empty)
    response_empty = await auth_client.get("/listings", params={"district": "Kathmandu"})
    assert response_empty.status_code == 200
    assert response_empty.json()["total"] == 0
    
    # 3. Filter for Kaski (should have 1)
    response_match = await auth_client.get("/listings", params={"district": "Kaski"})
    assert response_match.status_code == 200
    assert response_match.json()["total"] == 1
    assert response_match.json()["items"][0]["title"] == "Lake House in Pokhara"

@pytest.mark.asyncio
async def test_get_non_existent_listing(client: AsyncClient):
    random_id = str(uuid4())
    response = await client.get(f"/listings/{random_id}")
    assert response.status_code == 404
@pytest.mark.asyncio
async def test_create_and_search_listing(auth_client: AsyncClient):
    # 1. Create a listing
    payload = {
        "title": "Luxury Villa in Kathmandu",
        "description": "A beautiful modern villa with garden, very spacious and central.",
        "price": 25000000,
        "district": "Kathmandu",
        "municipality": "Kathmandu Metropolitan",
        "ward_number": "3",
        "property_type": "house",
        "bedrooms": 4,
        "bathrooms": 3,
        "car_spaces": 2,
        "land_size_m2": 500
    }
    create_response = await auth_client.post("/listings", json=payload)
    assert create_response.status_code == 201
    created_id = create_response.json()["id"]
    
    # 2. Search by keyword
    # We test the search logic. Even with basic ilike, this should find it.
    search_response = await auth_client.get("/listings", params={"keyword": "Villa"})
    assert search_response.status_code == 200
    data = search_response.json()
    assert data["total"] >= 1
    assert any(item["id"] == created_id for item in data["items"])

    # 3. Get detail
    detail_response = await auth_client.get(f"/listings/{created_id}")
    assert detail_response.status_code == 200
    assert detail_response.json()["title"] == "Luxury Villa in Kathmandu"
    assert "agent" in detail_response.json()
