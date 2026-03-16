# Temperature Monitor SDK

A comprehensive Software Development Kit (SDK) for the Body Temperature Monitoring IoT Platform.

## Version

**Current Version: 1.0.0**

## Overview

The Temperature Monitor SDK provides a complete solution for building IoT-based body temperature monitoring systems. It includes:

- **Python BLE SDK**: Connect to ESP32 devices via Bluetooth Low Energy
- **ESP32 Firmware**: Arduino-based firmware for temperature sensing
- **FastAPI Backend**: REST API for data collection and management
- **React Dashboard**: Real-time monitoring dashboard
- **Build Tools**: Scripts for building and deploying all components

## Features

- Real-time body temperature monitoring via IR sensor (MLX90614)
- BLE connectivity for wireless data transmission
- Cloud data upload with automatic retry
- Multi-patient management
- Alert system for fever detection
- OLED display for local feedback
- RESTful API for data access
- React-based real-time dashboard

## Installation

### Python SDK

```bash
pip install temperature-monitor-sdk
```

Or install from source:

```bash
cd sdk/temperature_monitor_sdk
pip install -e .
```

### Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Dashboard Dependencies

```bash
cd dashboard/react_iot_dashboard
npm install
```

## Quick Start

### 1. Setup ESP32 Firmware

```bash
cd firmware/platformio
pio run upload
```

### 2. Start Backend Server

```bash
cd backend/fastapi_server
uvicorn main:app --reload
```

### 3. Start Dashboard

```bash
cd dashboard/react_iot_dashboard
npm start
```

### 4. Use Python SDK

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def main():
    device = TemperatureDevice()
    
    # Scan for devices
    devices = await device.scan()
    print(f"Found {len(devices)} device(s)")
    
    # Connect and read temperature
    if await device.connect():
        data = await device.read_temperature()
        print(f"Temperature: {data['temperature']}°C")

asyncio.run(main())
```

## Project Structure

```
temperature_monitor_sdk/
├── __init__.py          # SDK initialization
├── version.py           # Version information
├── config.py           # Configuration module
├── python/             # Python BLE SDK
│   ├── ble_client.py   # BLE communication
│   ├── device.py      # Main device class
│   ├── device_scanner.py
│   ├── temperature_reader.py
│   ├── cloud_uploader.py
│   └── json_formatter.py
├── firmware/           # ESP32 Firmware
│   ├── platformio.ini
│   ├── src/
│   │   └── main.cpp
│   └── include/
│       ├── config.h
│       ├── sensor.h
│       ├── display.h
│       └── ble_server.h
├── backend/            # FastAPI Backend
│   ├── main.py
│   ├── config.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   └── requirements.txt
├── dashboard/          # React Dashboard
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── config.js
│       ├── components/
│       └── pages/
└── scripts/           # Build scripts
    ├── build_all.py
    └── deploy.py
```

## Configuration

### Python SDK Configuration

```python
from temperature_monitor_sdk import SDKConfig

config = SDKConfig(
    api_base_url="http://localhost:8000/api",
    scan_timeout=10,
    fever_threshold=38.0,
    normal_temp_min=36.0,
    normal_temp_max=37.5
)
```

### Environment Variables

- `API_BASE_URL`: Backend API URL
- `API_TIMEOUT`: Request timeout in seconds
- `LOG_LEVEL`: Logging level (DEBUG, INFO, WARNING, ERROR)
- `DATABASE_URL`: MongoDB connection string

## API Reference

### Python SDK

#### TemperatureDevice

Main class for device management.

```python
device = TemperatureDevice()
await device.scan()           # Scan for BLE devices
await device.connect()        # Connect to device
await device.read_temperature()  # Read temperature
await device.start_monitoring(interval=5)  # Start monitoring
```

#### BLEClient

Low-level BLE communication.

```python
client = BLEClient()
await client.scan()           # Scan for devices
await client.connect(addr)    # Connect to device
await client.read_characteristic()  # Read data
```

### REST API

#### Endpoints

- `GET /api/devices` - List all devices
- `POST /api/temperature` - Upload temperature reading
- `GET /api/patients` - List all patients
- `POST /api/patient` - Register new patient
- `GET /api/history` - Get temperature history

## Development

### Running Tests

```bash
cd sdk/temperature_monitor_sdk
pytest
```

### Building Package

```bash
cd sdk/temperature_monitor_sdk
python setup.py sdist
```

## License

MIT License

## Support

For issues and questions, please visit our GitHub repository.
