from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application-wide configuration.

    All values are loaded from the environment (or a .env file).
    Pydantic validates types and sets defaults for local development.
    """

    APP_NAME: str = "E3OS Compliance Portal"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Database: PostgreSQL by default / SQLite for tests & fallback
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/e3os_compliance"

    # JWT Authentication
    SECRET_KEY: str = "e3os-secret-key-change-in-production-take-home"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


# Singleton instance
settings = Settings()
