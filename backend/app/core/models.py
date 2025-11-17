from datetime import datetime
from sqlalchemy import String, Integer, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Game(Base):
    __tablename__ = "games"
    
    id: Mapped[str] = mapped_column(String, primary_key=True)
    secret_code: Mapped[list[int]] = mapped_column(JSON)
    attempts: Mapped[list[dict]] = mapped_column(JSON)
    status: Mapped[str] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    total_attempts: Mapped[int] = mapped_column(Integer)

