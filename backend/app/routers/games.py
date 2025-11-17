from fastapi import APIRouter, Depends, HTTPException, Header
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.redis_client import get_redis
from app.schemas import (
    CreateGameRequest,
    CreateGameResponse,
    JoinGameRequest,
    JoinGameResponse,
    GuessRequest,
    GuessResponse,
    GameStatus,
    GameHistory,
    GuessResult,
    GameListItem
)
from app.services import GameService

router = APIRouter(prefix="/games", tags=["games"])


@router.post("", response_model=CreateGameResponse)
async def create_game(
    request: CreateGameRequest,
    redis: Redis = Depends(get_redis),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    game_id = await GameService.create_game(redis, request.secret_code, x_player_id)
    return CreateGameResponse(game_id=game_id, status="waiting")


@router.post("/{game_id}/join", response_model=JoinGameResponse)
async def join_game(
    game_id: str,
    request: JoinGameRequest,
    redis: Redis = Depends(get_redis),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    # Check if player is already in the game
    player_role = await GameService.get_player_role(redis, game_id, x_player_id)
    
    if player_role == "guesser":
        # Player is already a guesser, return current role
        game_data = await redis.hgetall(f"game:{game_id}")
        game_status = game_data.get("status", "active")
        return JoinGameResponse(
            game_id=game_id,
            status=game_status,
            message="You are already a guesser in this game",
            role="guesser"
        )
    
    # Try to join with requested role
    result = await GameService.join_game(redis, game_id, x_player_id, request.role)
    
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["message"])
    
    game_data = await redis.hgetall(f"game:{game_id}")
    game_status = game_data.get("status", "waiting")
    
    return JoinGameResponse(
        game_id=game_id,
        status=game_status,
        message=result["message"],
        role=result["role"]
    )


@router.post("/{game_id}/guess", response_model=GuessResponse)
async def make_guess(
    game_id: str,
    request: GuessRequest,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    result = await GameService.make_guess(redis, game_id, request.guess, x_player_id)
    
    if result is None:
        raise HTTPException(status_code=403, detail="Game not found, not active, or you are not the guesser")
    
    # Save to history if game is over (win or loss)
    if result.get("is_game_over", False):
        await GameService.save_to_history(redis, db, game_id)
    
    return GuessResponse(
        guess=result["guess"],
        result=GuessResult(
            well_placed=result["result"]["well_placed"],
            misplaced=result["result"]["misplaced"]
        ),
        is_correct=result["is_correct"],
        status=result["status"]
    )


@router.get("/{game_id}", response_model=GameStatus)
async def get_game_status(
    game_id: str,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    status = await GameService.get_game_status(redis, game_id, db, x_player_id)
    
    if status is None:
        raise HTTPException(status_code=404, detail="Game not found")
    
    return GameStatus(**status)


@router.get("/history/list", response_model=list[GameHistory])
async def get_game_history(
    limit: int = 10,
    db: AsyncSession = Depends(get_db)
):
    games = await GameService.get_history(db, limit)
    
    return [
        GameHistory(
            id=game.id,
            secret_code=game.secret_code,
            attempts=game.attempts,
            status=game.status,
            created_at=game.created_at,
            completed_at=game.completed_at,
            total_attempts=game.total_attempts
        )
        for game in games
    ]


@router.get("/all/list", response_model=list[GameListItem])
async def get_all_games(
    limit: int = 20,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db)
):
    games = await GameService.get_all_games(redis, db, limit)
    return games

