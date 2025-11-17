import pytest
from unittest.mock import AsyncMock, patch
from datetime import datetime

from app.api.v1.services.game_service import GameService, MAX_ATTEMPTS


@pytest.mark.asyncio
async def test_check_guess_correct(game_service, sample_secret_code):
    guess = [1, 2, 3, 4]
    result = game_service._check_guess(guess, sample_secret_code)
    assert result["well_placed"] == 4
    assert result["misplaced"] == 0


@pytest.mark.asyncio
async def test_check_guess_partial(game_service, sample_secret_code):
    guess = [1, 2, 3, 5]
    result = game_service._check_guess(guess, sample_secret_code)
    assert result["well_placed"] == 3
    assert result["misplaced"] == 0


@pytest.mark.asyncio
async def test_check_guess_misplaced(game_service, sample_secret_code):
    guess = [4, 3, 2, 1]
    result = game_service._check_guess(guess, sample_secret_code)
    assert result["well_placed"] == 0
    assert result["misplaced"] == 4


@pytest.mark.parametrize("guess,secret_code,expected_well_placed,expected_misplaced", [
    ([1, 2, 3, 4], [1, 2, 3, 4], 4, 0),
    ([1, 2, 3, 5], [1, 2, 3, 4], 3, 0),
    ([5, 6, 7, 8], [1, 2, 3, 4], 0, 0),
    ([4, 3, 2, 1], [1, 2, 3, 4], 0, 4),
    ([1, 1, 1, 1], [1, 2, 3, 4], 1, 0),
    ([1, 1, 2, 2], [1, 2, 1, 2], 2, 2),
])
def test_check_guess_parametrized(game_service, guess, secret_code, expected_well_placed, expected_misplaced):
    result = game_service._check_guess(guess, secret_code)
    assert result["well_placed"] == expected_well_placed
    assert result["misplaced"] == expected_misplaced


@pytest.mark.asyncio
async def test_create_game(game_service, mock_redis, sample_secret_code, sample_player_id):
    mock_redis.hset = AsyncMock()
    mock_redis.expire = AsyncMock()
    
    game_id = await game_service.create_game(mock_redis, sample_secret_code, sample_player_id)
    
    assert game_id
    assert len(game_id) > 0
    mock_redis.hset.assert_called_once()
    mock_redis.expire.assert_called_once()


@pytest.mark.asyncio
async def test_get_player_role_creator(game_service, mock_redis, sample_game_id, sample_player_id):
    mock_redis.exists = AsyncMock(return_value=True)
    mock_redis.hgetall = AsyncMock(return_value={
        "creator_id": sample_player_id,
        "guesser_id": ""
    })
    
    role = await game_service.get_player_role(mock_redis, sample_game_id, sample_player_id)
    
    assert role == "creator"


@pytest.mark.asyncio
async def test_get_player_role_guesser(game_service, mock_redis, sample_game_id, sample_player_id):
    mock_redis.exists = AsyncMock(return_value=True)
    mock_redis.hgetall = AsyncMock(return_value={
        "creator_id": "other_player",
        "guesser_id": sample_player_id
    })
    
    role = await game_service.get_player_role(mock_redis, sample_game_id, sample_player_id)
    
    assert role == "guesser"


@pytest.mark.asyncio
async def test_get_player_role_spectator(game_service, mock_redis, sample_game_id, sample_player_id):
    mock_redis.exists = AsyncMock(return_value=True)
    mock_redis.hgetall = AsyncMock(return_value={
        "creator_id": "other_player",
        "guesser_id": "another_player"
    })
    mock_redis.sismember = AsyncMock(return_value=True)
    
    role = await game_service.get_player_role(mock_redis, sample_game_id, sample_player_id)
    
    assert role == "spectator"


@pytest.mark.asyncio
async def test_make_guess_max_attempts(game_service, mock_redis, sample_game_id, sample_player_id, sample_secret_code):
    import json
    attempts = []
    for i in range(MAX_ATTEMPTS - 1):
        attempts.append({"guess": [5, 6, 7, 8], "well_placed": 0, "misplaced": 0})
    
    game_data = {
        "status": "active",
        "guesser_id": sample_player_id,
        "secret_code": json.dumps(sample_secret_code),
        "attempts": json.dumps(attempts)
    }
    mock_redis.hgetall = AsyncMock(return_value=game_data)
    mock_redis.hset = AsyncMock()
    
    result = await game_service.make_guess(mock_redis, sample_game_id, [5, 6, 7, 8], sample_player_id)
    
    assert result
    assert result["is_game_over"] is True
    assert result["status"] == "completed"

