"""
SDK Configuration Module
Provides centralized configuration for the Temperature Monitor SDK
"""

import os
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class SDKConfig:
    """Central configuration class for the Temperature Monitor SDK."""

    # API Configuration
    api_base_url: str = field(default="http://localhost:8002/api")
    api_timeout: int = field(default=30)
    api_key: Optional[str] = field(default=None)

    # BLE Configuration
    scan_timeout: int = field(default=10)  # seconds
    reconnect_delay: int = field(default=5)  # seconds
    max_reconnect_attempts: int = field(default=3)

    # Device UUIDs
    service_uuid: str = field(
        default="4fafc201-1fb5-459e-8fcc-c5c9c331914b"
    )
    characteristic_uuid: str = field(
        default="beb5483e-36e1-4688-b7f5-ea07361b26a8"
    )

    # Device Name Prefix
    device_name_prefix: str = field(default="HealthTemp")

    # Temperature Thresholds (Celsius)
    fever_threshold: float = field(default=38.0)
    normal_temp_min: float = field(default=36.0)
    normal_temp_max: float = field(default=37.5)
    critical_temp: float = field(default=40.0)

    # Logging Configuration
    log_level: str = field(default="INFO")
    log_format: str = field(
        default="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    )
    log_file: Optional[str] = field(default=None)

    # Database Configuration
    database_url: str = field(default="mongodb://localhost:27017")
    database_name: str = field(default="temperature_monitor")

    # Dashboard Configuration
    dashboard_port: int = field(default=3000)
    dashboard_host: str = field(default="localhost")

    # Backend Configuration
    backend_port: int = field(default=8002)
    backend_host: str = field(default="0.0.0.0")

    # Firmware Configuration
    firmware_port: str = field(default="/dev/ttyUSB0")
    firmware_baudrate: int = field(default=115200)

    # Upload Configuration
    upload_interval: int = field(default=60)  # seconds
    batch_size: int = field(default=10)
    retry_attempts: int = field(default=3)

    @classmethod
    def from_env(cls):
        """Create configuration from environment variables."""
        return cls(
            api_base_url=os.getenv("API_BASE_URL", "http://localhost:8002/api"),
            api_timeout=int(os.getenv("API_TIMEOUT", "30")),
            api_key=os.getenv("API_KEY"),
            scan_timeout=int(os.getenv("SCAN_TIMEOUT", "10")),
            log_level=os.getenv("LOG_LEVEL", "INFO"),
            database_url=os.getenv("DATABASE_URL", "mongodb://localhost:27017"),
            database_name=os.getenv("DATABASE_NAME", "temperature_monitor"),
        )

    def to_dict(self):
        """Convert configuration to dictionary."""
        return {
            "api_base_url": self.api_base_url,
            "api_timeout": self.api_timeout,
            "scan_timeout": self.scan_timeout,
            "service_uuid": self.service_uuid,
            "characteristic_uuid": self.characteristic_uuid,
            "device_name_prefix": self.device_name_prefix,
            "fever_threshold": self.fever_threshold,
            "normal_temp_min": self.normal_temp_min,
            "normal_temp_max": self.normal_temp_max,
            "log_level": self.log_level,
        }


# Default configuration instance
default_config = SDKConfig()

# Constants
API_VERSION = "v1"
MAX_TEMP_READINGS = 1000
CACHE_EXPIRY = 300  # seconds
