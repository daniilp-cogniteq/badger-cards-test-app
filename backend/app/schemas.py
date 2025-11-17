from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class CreateGameRequest(BaseModel):
    secret_code: list[int] = Field(..., min_length=4, max_length=4)
    
    @field_validator("secret_code")
    @classmethod
    def validate_secret_code(cls, v: list[int]) -> list[int]:
        if not all(0 <= digit <= 9 for digit in v):
            raise ValueError("All digits must be between 0 and 9")
        return v


class CreateGameResponse(BaseModel):
    game_id: str
    status: str


class JoinGameRequest(BaseModel):
    game_id: str
    role: str = "guesser"


class JoinGameResponse(BaseModel):
    game_id: str
    status: str
    message: str
    role: str | None


class GuessRequest(BaseModel):
    guess: list[int] = Field(..., min_length=4, max_length=4)
    
    @field_validator("guess")
    @classmethod
    def validate_guess(cls, v: list[int]) -> list[int]:
        if not all(0 <= digit <= 9 for digit in v):
            raise ValueError("All digits must be between 0 and 9")
        return v


class GuessResult(BaseModel):
    well_placed: int
    misplaced: int


class GuessResponse(BaseModel):
    guess: list[int]
    result: GuessResult
    is_correct: bool
    status: str


class AttemptHistory(BaseModel):
    guess: list[int]
    well_placed: int
    misplaced: int


class GameStatus(BaseModel):
    game_id: str
    status: str
    attempts: list[AttemptHistory]
    total_attempts: int
    player_role: str | None = None
    creator_id: str | None = None
    guesser_id: str | None = None
    secret_code: list[int] | None = None


class GameHistory(BaseModel):
    id: str
    secret_code: list[int]
    attempts: list[AttemptHistory]
    status: str
    created_at: datetime
    completed_at: datetime | None
    total_attempts: int


class GameListItem(BaseModel):
    id: str
    status: str
    total_attempts: int
    created_at: str
    completed_at: str | None
    is_active: bool

