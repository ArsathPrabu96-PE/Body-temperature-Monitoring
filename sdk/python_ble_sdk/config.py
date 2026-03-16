"""
Configuration file for Python BLE SDK
"""

# Cloud API Configuration
# Note: Backend runs on port 8000, API routes are under /api prefix
API_BASE_URL = "http://localhost:8002/api"
API_TIMEOUT = 30

# BLE Configuration
SCAN_TIMEOUT = 10  # seconds
RECONNECT_DELAY = 5  # seconds
MAX_RECONNECT_ATTEMPTS = 3

# Device UUIDs
SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8"

# Device Name Prefix
DEVICE_NAME_PREFIX = "HealthTemp"

# Temperature Thresholds
FEVER_THRESHOLD = 38.0  # Celsius
NORMAL_TEMP_MIN = 36.0
NORMAL_TEMP_MAX = 37.5

# Logging Configuration
LOG_LEVEL = "INFO"
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
