# ESP32 Temperature Monitoring Firmware

## Hardware Requirements

- ESP32 Development Board
- MLX90614 Infrared Temperature Sensor
- SSD1306 0.96" OLED Display
- Push Button
- 18650 Battery with TP4056 charging module

## Hardware Connections

### MLX90614 (I2C)
- SDA → GPIO21
- SCL → GPIO22
- VCC → 3.3V
- GND → GND

### OLED SSD1306 (I2C)
- SDA → GPIO21
- SCL → GPIO22
- VCC → 3.3V
- GND → GND

### Push Button
- GPIO4 → Button → GND

## Installation

1. Install MicroPython on ESP32 using MicroPico VS Code extension
2. Upload all Python files to the ESP32
3. The device will automatically start on power up

## Usage

1. Power on the device
2. Enter patient information (Name, Age, Gender) via BLE
3. Press short button to start BLE pairing
4. Long press to reset BLE settings
5. Temperature data will be broadcast via BLE every 3 seconds

## Features

- MLX90614 infrared temperature sensor
- SSD1306 OLED display
- BLE GATT server
- Push button controls
- Auto-reconnection
- JSON data format
