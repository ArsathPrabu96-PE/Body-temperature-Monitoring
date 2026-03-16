"""
Application Configuration
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings"""
    
    # Database - Use MongoDB Atlas for cloud storage
    # Default to empty - must be set via .env file for security
    DATABASE_URL: str = ""
    DATABASE_NAME: str = "temperature_monitoring"
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.DATABASE_URL:
            raise ValueError("DATABASE_URL must be set in .env file")
    
    # API
    API_TITLE: str = "IoT Temperature Monitoring API"
    API_VERSION: str = "1.0.0"
    API_DESCRIPTION: str = "Backend API for ESP32 body temperature monitoring"
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:8080",
        "http://localhost",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:8080",
        "http://10.174.80.7:3000",
        "http://10.174.80.7:8080",
        "http://10.174.80.1:3000",
        "http://10.174.80.1",
        "http://10.174.80.218:3000",
        "http://10.174.80.218",
        "ws://localhost:3000",
        "ws://localhost:3001",
        "ws://localhost:8080",
        "ws://127.0.0.1:3000",
        "ws://127.0.0.1:3001",
        "wss://localhost:3000",
        "wss://localhost:3001",
    ]
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8002
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
