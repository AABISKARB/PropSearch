import asyncio
import uuid
import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy import text, NullPool
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from typing import AsyncGenerator

from app.main import app
from app.db.session import get_db
from app.db.models import Base, Agent
from app.auth.schemas import TokenPayload
from app.dependencies import get_current_user
from app.config import settings

TEST_DATABASE_URL = settings.TEST_DATABASE_URL

@pytest.fixture(scope="session")
def event_loop():
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="session")
async def test_engine():
    # Use NullPool to avoid connection sharing issues during tests
    engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
    
    # Initialize schema and triggers
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
        
        # Create full-text search trigger function
        await conn.execute(text("""
            CREATE OR REPLACE FUNCTION properties_tsvector_trigger() RETURNS trigger AS $$
            BEGIN
              new.search_vector :=
                setweight(to_tsvector('english', coalesce(new.title, '')), 'A') ||
                setweight(to_tsvector('english', coalesce(new.district, '')), 'B') ||
                setweight(to_tsvector('english', coalesce(new.description, '')), 'C');
              return new;
            END
            $$ LANGUAGE plpgsql;
        """))
        
        # Drop and recreate the trigger separately
        await conn.execute(text("DROP TRIGGER IF EXISTS tsvectorupdate ON properties;"))
        await conn.execute(text("""
            CREATE TRIGGER tsvectorupdate BEFORE INSERT OR UPDATE ON properties 
            FOR EACH ROW EXECUTE FUNCTION properties_tsvector_trigger();
        """))
        
    yield engine
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest.fixture
async def db_session(test_engine) -> AsyncGenerator[AsyncSession, None]:
    session_factory = async_sessionmaker(
        bind=test_engine, 
        expire_on_commit=False, 
        class_=AsyncSession
    )
    async with session_factory() as session:
        yield session
        # Rollback everything after the test to keep the DB clean
        await session.rollback()

@pytest.fixture
async def client(db_session) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest.fixture
async def test_agent(db_session: AsyncSession) -> Agent:
    agent = Agent(
        name="Test Agent",
        email=f"test_{uuid.uuid4().hex}@propsearch.com",
        agency_name="Test Agency",
        hashed_password="notneededfortest"
    )
    db_session.add(agent)
    await db_session.commit()
    await db_session.refresh(agent)
    return agent

@pytest.fixture
async def auth_client(client: AsyncClient, test_agent: Agent) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_current_user():
        return TokenPayload(sub=test_agent.id, is_admin=False, exp=9999999999)

    app.dependency_overrides[get_current_user] = override_get_current_user
    yield client
    # Dependency overrides are cleared by the base client fixture's cleanup
