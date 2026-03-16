# Python BLE SDK for ESP32 Temperature Monitor

## Overview

This SDK provides Python tools to connect to the ESP32 temperature monitoring device via Bluetooth Low Energy (BLE), read temperature data, and upload it to a cloud backend.

## Requirements

- Python 3.8+
- bleak (BLE client library)
- requests (HTTP client)
- asyncio (async support)

## Installation

```bash
pip install bleak requests asyncio
```

## Project Structure

```
python_ble_sdk/
├── __init__.py
├── config.py
├── device.py
├── device_scanner.py
├── ble_client.py
├── temperature_reader.py
├── json_formatter.py
├── cloud_uploader.py
└── requirements.txt
```

## Quick Start

```python
from sdk.device import TemperatureDevice

# Create device instance
device = TemperatureDevice()

# Connect to device
device.connect()

# Read temperature
data = device.read_temperature()
print(f"Temperature: {data['temperature']}°C")

# Send to cloud
device.send_to_cloud(data)

# Disconnect
device.disconnect()
```

## Features

- BLE device scanning and discovery
- Automatic connection and reconnection
- Temperature data reading
- JSON data formatting
- Cloud backend upload
- Event callbacks

## API Reference

### TemperatureDevice

Main class for device interaction.

#### Methods

- `scan()` - Scan for available BLE devices
- `connect(device_address)` - Connect to a specific device
- `disconnect()` - Disconnect from device
- `read_temperature()` - Read current temperature data
- `send_to_cloud(data)` - Upload data to cloud backend

## Configuration

Edit `config.py` to configure:
- Cloud API endpoint
- BLE scan timeout
- Reconnection settings
- Device UUIDs
