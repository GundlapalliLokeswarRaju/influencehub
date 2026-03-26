from pydantic_settings import BaseSettings
from functools import lru_cache
import json
import os


class Settings(BaseSettings):
    # Firebase
    firebase_credentials_path: str = os.getenv("FIREBASE_CREDENTIALS_PATH", "./serviceAccountKey.json")
    firebase_database_url: str = os.getenv("FIREBASE_DATABASE_URL", "")

    # SQL Server Database URL
    sql_database_url: str = os.getenv("SQL_DATABASE_URL", "mssql+pyodbc://localhost\\SQLEXPRESS/influencehub?driver=ODBC+Driver+17+for+SQL+Server&Trusted_Connection=yes")

    # JWT
    jwt_secret: str = "dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7

    # Instagram
    instagram_app_id: str = ""
    instagram_app_secret: str = ""
    instagram_redirect_uri: str = "http://localhost:8000/api/instagram/callback"

    # CORS
    frontend_url: str = "http://localhost:80"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
