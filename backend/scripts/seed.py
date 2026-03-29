import asyncio
import uuid
from datetime import datetime, timedelta, timezone
import random
from faker import Faker
from sqlalchemy import delete
from app.db.session import AsyncSessionLocal, engine
from app.db.models import Agent, Property, Base
from app.auth.jwt import get_password_hash
from app.config import settings

fake = Faker()

# Localized Nepalese Data
DISTRICTS = ["Kathmandu", "Lalitpur", "Bhaktapur", "Kaski", "Chitwan", "Rupandehi", "Morang"]
MUNICIPALITIES = ["Kathmandu Metropolitan", "Lalitpur Metropolitan", "Bharatpur Metropolitan", "Pokhara Metropolitan", "Budhanilkantha", "Kirtipur", "Thimi"]
PROPERTY_TYPES = ["house", "unit", "townhouse", "land"]
STATUSES = ["active", "under_offer", "sold"]

async def seed_data():
    async with AsyncSessionLocal() as session:
        # Clear existing data
        await session.execute(delete(Property))
        await session.execute(delete(Agent))
        
        # Create Agents
        agents = []
        hashed_password = get_password_hash(settings.SEED_PASSWORD)
        
        # 1 Admin Account (as requested)
        admin = Agent(
            id=uuid.uuid4(),
            name="Admin User",
            email="aabiskar98@gmail.com", # User's actual email
            phone="9841234567",
            agency_name="PropSearch Nepal",
            avatar_url=f"https://i.pravatar.cc/150?u={uuid.uuid4()}",
            is_admin=True,
            hashed_password=hashed_password
        )
        agents.append(admin)
            
        # 3 regular agents
        for i in range(3):
            agent = Agent(
                id=uuid.uuid4(),
                name=fake.name(),
                email=f"agent{i+1}@propsearch.com",
                phone=fake.phone_number()[:30],
                agency_name=fake.company(),
                avatar_url=f"https://i.pravatar.cc/150?u={uuid.uuid4()}",
                is_admin=False,
                hashed_password=hashed_password
            )
            agents.append(agent)
            
        session.add_all(agents)
        await session.commit()
        
        # Create Properties (Localized)
        properties = []
        for _ in range(50):
            agent = random.choice(agents)
            is_active = random.random() < 0.7
            status = "active" if is_active else random.choice(["under_offer", "sold"])
            
            # Ensure some have internal notes for admin testing
            has_notes = random.random() < 0.3
            internal_notes = fake.paragraph() if has_notes else None
            
            created_at = datetime.now(timezone.utc) - timedelta(days=random.randint(0, 30))
            
            # Adjust price for NRS (millions)
            price = random.randint(5, 100) * 1000000 
            
            prop = Property(
                id=uuid.uuid4(),
                agent_id=agent.id,
                title=f"{random.choice(['Beautiful', 'Modern', 'Spacious', 'Central'])} {random.choice(PROPERTY_TYPES).capitalize()} in {random.choice(DISTRICTS)}",
                description=fake.text(max_nb_chars=500),
                price=price,
                district=random.choice(DISTRICTS),
                municipality=random.choice(MUNICIPALITIES),
                ward_number=str(random.randint(1, 32)),
                property_type=random.choice(PROPERTY_TYPES),
                bedrooms=random.randint(1, 6),
                bathrooms=random.randint(1, 5),
                car_spaces=random.randint(0, 4),
                land_size_m2=random.randint(80, 500),
                internal_notes=internal_notes,
                status=status,
                images=[f"https://picsum.photos/seed/{uuid.uuid4()}/800/600" for _ in range(random.randint(1, 5))],
                created_at=created_at
            )
            properties.append(prop)
            
        session.add_all(properties)
        await session.commit()
        
    print(f"✅ Localization Success: Seeded {len(agents)} agents and {len(properties)} properties (NPR context).")

if __name__ == "__main__":
    asyncio.run(seed_data())
