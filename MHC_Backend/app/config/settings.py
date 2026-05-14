from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path

_ENV_FILE = Path(__file__).resolve().parent.parent.parent / ".env"


class Settings(BaseSettings):
    # Server
    PORT: int = 5000

    # HIS Database (SQL Server)
    HIS_HOST: str = "localhost"
    HIS_DB: str = ""
    HIS_USER: str = ""
    HIS_PASSWORD: str = ""
    HIS_PORT: int = 1433

    # EMR Database (PostgreSQL)
    EMR_HOST: str = "localhost"
    EMR_PORT: int = 5432
    EMR_DB: str = ""
    EMR_USER: str = ""
    EMR_PASSWORD: str = ""

    # CORS
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = str(_ENV_FILE)
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
