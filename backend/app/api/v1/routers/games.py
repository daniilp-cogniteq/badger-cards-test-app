from fastapi import APIRouter, Depends, HTTPException, Header
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.redis_client import get_redis
from app.api.v1.services.game_service import GameService
from app.api.v1.schemas import (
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

router = APIRouter(prefix="/games", tags=["games"])


def get_game_service() -> GameService:
    return GameService()


@router.post("", response_model=CreateGameResponse)
async def create_game(
    request: CreateGameRequest,
    redis: Redis = Depends(get_redis),
    game_service: GameService = Depends(get_game_service),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    game_id = await game_service.create_game(redis, request.secret_code, x_player_id)
    return CreateGameResponse(game_id=game_id, status="waiting")


@router.post("/{game_id}/join", response_model=JoinGameResponse)
async def join_game(
    game_id: str,
    request: JoinGameRequest,
    redis: Redis = Depends(get_redis),
    game_service: GameService = Depends(get_game_service),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    result = await game_service.join_game_with_response(redis, game_id, x_player_id, request.role)
    
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["message"])
    
    return JoinGameResponse(
        game_id=result["game_id"],
        status=result["status"],
        message=result["message"],
        role=result["role"]
    )


@router.post("/{game_id}/guess", response_model=GuessResponse)
async def make_guess(
    game_id: str,
    request: GuessRequest,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    game_service: GameService = Depends(get_game_service),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    result = await game_service.make_guess_and_save_if_completed(
        redis, db, game_id, request.guess, x_player_id
    )
    
    if not result:
        raise HTTPException(status_code=403, detail="Game not found, not active, or you are not the guesser")
    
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
    game_service: GameService = Depends(get_game_service),
    x_player_id: str = Header(..., alias="X-Player-ID")
):
    status = await game_service.get_game_status(redis, game_id, db, x_player_id)
    
    if not status:
        raise HTTPException(status_code=404, detail="Game not found")
    
    return GameStatus(**status)


@router.get("/history/list", response_model=list[GameHistory])
async def get_game_history(
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    game_service: GameService = Depends(get_game_service)
):
    games = await game_service.get_history_as_dicts(db, limit)
    
    return [GameHistory(**game) for game in games]


@router.get("/all/list", response_model=list[GameListItem])
async def get_all_games(
    limit: int = 20,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    game_service: GameService = Depends(get_game_service)
):
    games = await game_service.get_all_games(redis, db, limit)
    return games

