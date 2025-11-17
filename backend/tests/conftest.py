import pytest
from unittest.mock import AsyncMock, MagicMock
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.services.game_service import GameService


@pytest.fixture
def mock_redis():
    return AsyncMock(spec=Redis)


@pytest.fixture
def mock_db():
    return AsyncMock(spec=AsyncSession)


@pytest.fixture
def game_service():
    return GameService()


@pytest.fixture
def sample_secret_code():
    return [1, 2, 3, 4]


@pytest.fixture
def sample_game_id():
    return "test_game_id"


@pytest.fixture
def sample_player_id():
    return "test_player_id"

