# ESP32 PlatformIO Firmware

Production-grade C++ firmware for ESP32 Body Temperature Monitor using PlatformIO.

## Features

- MLX90614 infrared temperature sensor integration
- SSD1306 OLED display support
- NimBLE GATT server for BLE communication
- Button handling with short/long press detection
- Real-time temperature monitoring
- JSON data broadcasting

## Hardware Requirements

- ESP32 Development Board
- MLX90614 Infrared Temperature Sensor
- SSD1306 0.96" OLED Display
- Push Button
- 18650 Battery (optional)
- TP4056 Charging Module (optional)

## Hardware Connections

### MLX90614 (I2C)
| Pin | GPIO |
|-----|------|
| SDA | GPIO21 |
| SCL | GPIO22 |
| VCC | 3.3V |
| GND | GND |

### OLED SSD1306 (I2C)
| Pin | GPIO |
|-----|------|
| SDA | GPIO21 |
| SCL | GPIO22 |
| VCC | 3.3V |
| GND | GND |

### Push Button
| Pin | GPIO |
|-----|------|
| Signal | GPIO4 |
| GND | GND |

## Installation

### Prerequisites

1. Install [Visual Studio Code](https://code.visualstudio.com/)
2. Install [PlatformIO Extension](https://platformio.org/install/ide?install=vscode)

### Build and Upload

1. Open this project in VS Code
2. Connect ESP32 to your computer
3. Build the project: `PlatformIO: Build`
4. Upload to device: `PlatformIO: Upload`

Or use command line:

```bash
# Build
pio run

# Upload
pio run --target upload

# Monitor serial output
pio device monitor
```

## BLE Configuration

- Service Name: `HealthTempService`
- Service UUID: `4fafc201-1fb5-459e-8fcc-c5c9c331914b`
- Characteristic UUID: `beb5483e-36e1-4688-b7f5-ea07361b26a8`

### JSON Payload Format

```json
{
  "device_id": "ESP32_TEMP_001",
  "name": "John",
  "age": 32,
  "gender": "Male",
  "temperature": 36.8,
  "unit": "C",
  "timestamp": "2024-01-15T10:30:00"
}
```

## Button Behavior

- **Short Press**: Start BLE advertising/pairing
- **Long Press**: Reset BLE settings

## Temperature Thresholds

- Fever Alert: >= 38.0°C
- Normal Range: 36.1°C - 37.2°C

## Project Structure

```
platformio/
├── platformio.ini          # PlatformIO configuration
├── include/
│   └── config.h            # Hardware configuration
└── src/
    ├── main.cpp            # Main application
    ├── sensor.cpp          # MLX90614 driver
    ├── display.cpp         # SSD1306 driver
    └── ble_server.cpp      # NimBLE GATT server
```

## Dependencies

- [Adafruit MLX90614 Library](https://github.com/adafruit/Adafruit_MLX90614)
- [Adafruit SSD1306](https://github.com/adafruit/Adafruit_SSD1306)
- [Adafruit GFX Library](https://github.com/adafruit/Adafruit_GFX_Library)
- [NimBLE-Arduino](https://github.com/h2zero/NimBLE-Arduino)

## Troubleshooting

### Display not showing
- Check I2C connection
- Verify OLED address (0x3C)
- Check wiring

### Temperature reading error
- Verify MLX90614 address (0x5A)
- Ensure sensor is pointed at forehead
- Check distance (1-5 cm)

### BLE not connecting
- Ensure ESP32 is advertising
- Check device name in BLE scanner
- Verify no interference from other devices

## License

MIT License
