from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PORT: int = 5000
    MONGODB_URI: str = "mongodb://localhost:27017/libraryDB"
    JWT_SECRET: str = "supersecretjwtkeyforlibrarymanagement"
    JWT_EXPIRE_DAYS: int = 30
    CLIENT_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"

settings = Settings()
