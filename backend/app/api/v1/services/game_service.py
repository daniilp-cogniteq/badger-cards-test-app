import json
import secrets
from datetime import datetime
from typing import Optional
from redis.asyncio import Redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.models import Game

MAX_ATTEMPTS = 5


class GameService:
    @staticmethod
    def _generate_game_id() -> str:
        return secrets.token_urlsafe(8)
    
    @staticmethod
    def _check_guess(guess: list[int], secret_code: list[int]) -> dict[str, int]:
        guess_copy = guess.copy()
        secret_code_copy = secret_code.copy()
        
        well_placed = 0
        misplaced = 0
        
        for i in range(len(secret_code_copy)):
            if secret_code_copy[i] == guess_copy[i]:
                well_placed += 1
                secret_code_copy[i] = -1
                guess_copy[i] = -1
        
        for i in range(len(guess_copy)):
            if guess_copy[i] != -1:
                try:
                    misplaced_index = secret_code_copy.index(guess_copy[i])
                    misplaced += 1
                    secret_code_copy[misplaced_index] = -1
                except ValueError:
                    pass
        
        return {"well_placed": well_placed, "misplaced": misplaced}
    
    async def create_game(self, redis: Redis, secret_code: list[int], creator_id: str) -> str:
        game_id = self._generate_game_id()
        
        game_data = {
            "secret_code": json.dumps(secret_code),
            "attempts": json.dumps([]),
            "status": "waiting",
            "creator_id": creator_id,
            "guesser_id": "",
            "created_at": datetime.utcnow().isoformat()
        }
        
        await redis.hset(f"game:{game_id}", mapping=game_data)
        await redis.expire(f"game:{game_id}", 86400)
        
        return game_id
    
    async def get_player_role(self, redis: Redis, game_id: str, player_id: str) -> Optional[str]:
        game_exists = await redis.exists(f"game:{game_id}")
        if not game_exists:
            return None
        
        game_data = await redis.hgetall(f"game:{game_id}")
        creator_id = game_data.get("creator_id", "")
        guesser_id = game_data.get("guesser_id", "")
        
        if creator_id == player_id:
            return "creator"
        elif guesser_id == player_id:
            return "guesser"
        else:
            is_spectator = await redis.sismember(f"game:{game_id}:spectators", player_id)
            if is_spectator:
                return "spectator"
        
        return None
    
    async def join_game(self, redis: Redis, game_id: str, player_id: str, role: str = "guesser") -> dict:
        game_exists = await redis.exists(f"game:{game_id}")
        if not game_exists:
            return {"success": False, "role": None, "message": "Game not found"}
        
        game_data = await redis.hgetall(f"game:{game_id}")
        status = game_data.get("status")
        creator_id = game_data.get("creator_id", "")
        guesser_id = game_data.get("guesser_id", "")
        
        if role == "guesser":
            if status != "waiting":
                return {"success": False, "role": None, "message": "Game already has a guesser"}
            
            await redis.hset(f"game:{game_id}", mapping={
                "status": "active",
                "guesser_id": player_id
            })
            if creator_id and creator_id != player_id:
                await redis.sadd(f"game:{game_id}:spectators", creator_id)
            
            return {"success": True, "role": "guesser", "message": "Joined as guesser"}
        
        elif role == "spectator":
            if status == "completed":
                return {"success": False, "role": None, "message": "Game is already completed"}
            
            await redis.sadd(f"game:{game_id}:spectators", player_id)
            
            return {"success": True, "role": "spectator", "message": "Joined as spectator"}
        
        return {"success": False, "role": None, "message": "Invalid role"}
    
    async def get_game_status_for_join(self, redis: Redis, game_id: str, player_id: str) -> Optional[dict]:
        player_role = await self.get_player_role(redis, game_id, player_id)
        
        if player_role == "guesser":
            game_data = await redis.hgetall(f"game:{game_id}")
            if game_data:
                game_status = game_data.get("status", "active")
                return {
                    "game_id": game_id,
                    "status": game_status,
                    "message": "You are already a guesser in this game",
                    "role": "guesser"
                }
        
        return None
    
    async def get_game_status_after_join(self, redis: Redis, game_id: str) -> str:
        game_data = await redis.hgetall(f"game:{game_id}")
        return game_data.get("status", "waiting")
    
    async def join_game_with_response(
        self, 
        redis: Redis, 
        game_id: str, 
        player_id: str, 
        role: str
    ) -> dict:
        existing_status = await self.get_game_status_for_join(redis, game_id, player_id)
        if existing_status:
            return {
                "game_id": existing_status["game_id"],
                "status": existing_status["status"],
                "message": existing_status["message"],
                "role": existing_status["role"],
                "success": True
            }
        
        result = await self.join_game(redis, game_id, player_id, role)
        
        if not result["success"]:
            return result
        
        game_status = await self.get_game_status_after_join(redis, game_id)
        
        return {
            "game_id": game_id,
            "status": game_status,
            "message": result["message"],
            "role": result["role"],
            "success": True
        }
    
    async def make_guess(self, redis: Redis, game_id: str, guess: list[int], player_id: str) -> Optional[dict]:
        game_data = await redis.hgetall(f"game:{game_id}")
        
        if not game_data:
            return None
        
        if game_data["status"] != "active":
            return None
        
        guesser_id = game_data.get("guesser_id", "")
        if guesser_id != player_id:
            return None
        
        secret_code = json.loads(game_data["secret_code"])
        attempts = json.loads(game_data["attempts"])
        
        result = self._check_guess(guess, secret_code)
        
        attempt = {
            "guess": guess,
            "well_placed": result["well_placed"],
            "misplaced": result["misplaced"]
        }
        attempts.append(attempt)
        
        is_correct = result["well_placed"] == 4
        total_attempts = len(attempts)
        
        is_game_over = is_correct or total_attempts >= MAX_ATTEMPTS
        new_status = "completed" if is_game_over else game_data["status"]
        
        await redis.hset(f"game:{game_id}", mapping={
            "attempts": json.dumps(attempts),
            "status": new_status
        })
        
        if is_game_over:
            await redis.hset(f"game:{game_id}", "completed_at", datetime.utcnow().isoformat())
        
        return {
            "guess": guess,
            "result": result,
            "is_correct": is_correct,
            "status": new_status,
            "is_game_over": is_game_over
        }
    
    async def make_guess_and_save_if_completed(
        self, 
        redis: Redis, 
        db: AsyncSession, 
        game_id: str, 
        guess: list[int], 
        player_id: str
    ) -> Optional[dict]:
        result = await self.make_guess(redis, game_id, guess, player_id)
        
        if result and result.get("is_game_over", False):
            await self.save_to_history(redis, db, game_id)
        
        return result
    
    async def get_game_status(self, redis: Redis, game_id: str, db: Optional[AsyncSession] = None, player_id: Optional[str] = None) -> Optional[dict]:
        game_data = await redis.hgetall(f"game:{game_id}")
        
        player_role = None
        if player_id:
            player_role = await self.get_player_role(redis, game_id, player_id)
        
        if game_data:
            attempts = json.loads(game_data["attempts"])
            creator_id = game_data.get("creator_id", "")
            guesser_id = game_data.get("guesser_id", "")
            secret_code = json.loads(game_data.get("secret_code", "[]"))
            game_status = game_data.get("status", "")
            
            result = {
                "game_id": game_id,
                "status": game_status,
                "attempts": attempts,
                "total_attempts": len(attempts),
                "player_role": player_role,
                "creator_id": creator_id,
                "guesser_id": guesser_id
            }
            
            if player_role == "creator" or game_status == "completed":
                result["secret_code"] = secret_code
            
            return result
        
        if db:
            result = await db.execute(
                select(Game).where(Game.id == game_id)
            )
            game = result.scalar_one_or_none()
            
            if game:
                return {
                    "game_id": game.id,
                    "status": game.status,
                    "attempts": game.attempts,
                    "total_attempts": game.total_attempts,
                    "player_role": None,
                    "creator_id": None,
                    "guesser_id": None,
                    "secret_code": game.secret_code
                }
        
        return None
    
    async def save_to_history(self, redis: Redis, db: AsyncSession, game_id: str):
        game_data = await redis.hgetall(f"game:{game_id}")
        
        if not game_data or game_data["status"] != "completed":
            return
        
        secret_code = json.loads(game_data["secret_code"])
        attempts = json.loads(game_data["attempts"])
        created_at = datetime.fromisoformat(game_data["created_at"])
        completed_at = datetime.fromisoformat(game_data.get("completed_at", datetime.utcnow().isoformat()))
        
        game = Game(
            id=game_id,
            secret_code=secret_code,
            attempts=attempts,
            status=game_data["status"],
            created_at=created_at,
            completed_at=completed_at,
            total_attempts=len(attempts)
        )
        
        db.add(game)
        await db.commit()
        
        await redis.delete(f"game:{game_id}")
    
    async def get_history(self, db: AsyncSession, limit: int = 10) -> list[Game]:
        result = await db.execute(
            select(Game)
            .order_by(Game.completed_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())
    
    async def get_history_as_dicts(self, db: AsyncSession, limit: int = 10) -> list[dict]:
        games = await self.get_history(db, limit)
        return [
            {
                "id": game.id,
                "secret_code": game.secret_code,
                "attempts": game.attempts,
                "status": game.status,
                "created_at": game.created_at,
                "completed_at": game.completed_at,
                "total_attempts": game.total_attempts
            }
            for game in games
        ]
    
    async def get_all_games(self, redis: Redis, db: AsyncSession, limit: int = 20) -> list[dict]:
        games = []
        
        cursor = 0
        active_games = []
        while True:
            cursor, keys = await redis.scan(cursor, match="game:*", count=100)
            for key in keys:
                key_str = key.decode() if isinstance(key, bytes) else key
                if ":spectators" not in key_str:
                    active_games.append(key_str)
            if cursor == 0:
                break
        
        for game_key in active_games[:limit]:
            game_id = game_key.split(":")[1]
            game_data = await redis.hgetall(game_key)
            if game_data:
                attempts = json.loads(game_data.get("attempts", "[]"))
                games.append({
                    "id": game_id,
                    "status": game_data.get("status", ""),
                    "total_attempts": len(attempts),
                    "created_at": game_data.get("created_at", ""),
                    "completed_at": None,
                    "is_active": True
                })
        
        completed_games = await self.get_history(db, limit)
        for game in completed_games:
            games.append({
                "id": game.id,
                "status": game.status,
                "total_attempts": game.total_attempts,
                "created_at": game.created_at.isoformat(),
                "completed_at": game.completed_at.isoformat() if game.completed_at else None,
                "is_active": False
            })
        
        games.sort(key=lambda x: x["created_at"], reverse=True)
        return games[:limit]

