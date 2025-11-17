from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base
from app.core.redis_client import close_redis
from app.api.v1.routers import games


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    yield
    
    await close_redis()
    await engine.dispose()


app = FastAPI(
    title="Badger Cards Test App API",
    description="Multiplayer code-breaking game API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Player-ID"],
)

app.include_router(games.router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
