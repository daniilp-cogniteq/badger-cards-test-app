import redis.asyncio as redis
from app.core.config import settings


redis_client: redis.Redis | None = None


async def get_redis():
    global redis_client
    if not redis_client:
        redis_client = redis.from_url(settings.redis_url, decode_responses=True)
    return redis_client


async def close_redis():
    global redis_client
    if redis_client:
        await redis_client.close()

