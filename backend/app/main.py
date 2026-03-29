from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.auth.router import router as auth_router
from app.listings.router import router as listings_router
import os

def create_app() -> FastAPI:
    application = FastAPI(
        title="PropSearch API",
        description="Real-Estate Listing Search Platform API",
        version="0.1.0",
    )

    # CORS
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers
    application.include_router(auth_router)
    application.include_router(listings_router)

    # Static uploads directory
    os.makedirs("uploads", exist_ok=True)
    application.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

    @application.get("/health")

    async def health_check():
        return {"status": "ok"}

    return application

app = create_app()
