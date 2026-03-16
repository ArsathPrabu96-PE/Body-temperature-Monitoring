"""
Configuration file for ESP32 Temperature Monitoring Device
"""

# I2C Configuration
I2C_SDA = 21
I2C_SCL = 22
I2C_FREQ = 400000

# MLX90614 I2C Address
MLX90614_I2C_ADDR = 0x5A

# OLED SSD1306 I2C Address
SSD1306_I2C_ADDR = 0x3C

# Button Configuration
BUTTON_GPIO = 4

# Device Configuration
DEVICE_ID = "ESP32_TEMP_XXXX"
DEVICE_NAME = "HealthTempService"

# BLE Configuration
BLE_DEVICE_NAME = "HealthTemp_ESP32"
BLE_SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
BLE_CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8"

# Timing Configuration
REFRESH_INTERVAL_MS = 3000  # 3 seconds
BUTTON_LONG_PRESS_MS = 3000  # 3 seconds for long press

# Temperature Thresholds
FEVER_THRESHOLD = 38.0  # Celsius
NORMAL_TEMP_MIN = 36.0
NORMAL_TEMP_MAX = 37.5

# Patient Default Values
DEFAULT_NAME = "Patient"
DEFAULT_AGE = 25
DEFAULT_GENDER = "Unknown"
