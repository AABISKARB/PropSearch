from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    DATABASE_URL: str = ""
    TEST_DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/propsearch_test"
    SECRET_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_HOURS: int = 24
    SEED_PASSWORD: str = ""
    
    # API Base URL (for image links)
    API_BASE_URL: str = ""
    
    # CORS
    CORS_ORIGINS: list[str] = []

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
