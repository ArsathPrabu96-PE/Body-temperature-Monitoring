# Integration Guide

## Temperature Monitor SDK v1.0.0

This guide provides step-by-step instructions for integrating the Temperature Monitor SDK into your project.

---

## Prerequisites

### Hardware Requirements

- ESP32 development board
- MLX90614 infrared temperature sensor
- SSD1306 OLED display (128x64)
- USB cable for programming

### Software Requirements

- Python 3.8+
- Node.js 18+ (for dashboard)
- PlatformIO (for firmware)
- MongoDB (optional, for data storage)

---

## Quick Start

### 1. Install Python SDK

```bash
pip install temperature-monitor-sdk
```

Or from source:

```bash
cd sdk/temperature_monitor_sdk
pip install -e .
```

### 2. Flash Firmware

```bash
cd firmware/platformio
pio run upload
```

### 3. Start Backend

```bash
cd backend/fastapi_server
uvicorn main:app --reload
```

### 4. Start Dashboard

```bash
cd dashboard/react_iot_dashboard
npm install
npm start
```

---

## Python SDK Integration

### Basic Usage

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def main():
    device = TemperatureDevice()

    # Scan for devices
    devices = await device.scan()
    print(f"Found {len(devices)} devices")

    # Connect and read
    if await device.connect():
        data = await device.read_temperature()
        print(f"Temperature: {data['temperature']}°C")

asyncio.run(main())
```

### Continuous Monitoring

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def monitor():
    device = TemperatureDevice()

    # Set up callback
    def on_temp(data):
        print(f"Temperature: {data['temperature']}°C")

    device.on_temperature = on_temp

    # Connect
    await device.connect("AA:BB:CC:DD:EE:FF")

    # Start monitoring
    await device.start_monitoring(interval=5)

    # Keep running
    await asyncio.sleep(60)

    # Stop
    device.stop_monitoring()
    await device.disconnect()

asyncio.run(monitor())
```

### Custom Configuration

```python
from temperature_monitor_sdk import SDKConfig, TemperatureDevice

config = SDKConfig(
    api_base_url="https://api.example.com",
    fever_threshold=38.5,
    scan_timeout=15
)

device = TemperatureDevice(config)
```

---

## REST API Integration

### Upload Temperature

```bash
curl -X POST http://localhost:8000/api/temperature \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "ESP32_001",
    "patient_name": "John Doe",
    "patient_age": 30,
    "patient_gender": "Male",
    "temperature": 36.5,
    "unit": "C"
  }'
```

### Get Temperature History

```bash
curl "http://localhost:8000/api/history?limit=100"
```

---

## BLE Integration

### Scanning for Devices

```python
from temperature_monitor_sdk import DeviceScanner

scanner = DeviceScanner()
devices = await scanner.scan_devices(timeout=10)

for device in devices:
    print(f"{device['name']} at {device['address']}")
```

### Direct BLE Communication

```python
from temperature_monitor_sdk import BLEClient

client = BLEClient()

# Scan
devices = await client.scan()

# Connect
await client.connect("AA:BB:CC:DD:EE:FF")

# Read
data = await client.read_characteristic()

# Disconnect
await client.disconnect()
```

---

## Firmware Customization

### Changing Device Name

Edit `include/config.h`:

```c
#define DEVICE_NAME "MyTempSensor"
#define DEVICE_ID "MY_UNIQUE_ID"
```

### Adjusting Temperature Thresholds

```c
#define FEVER_THRESHOLD 38.0
#define NORMAL_TEMP_MIN 36.0
#define NORMAL_TEMP_MAX 37.5
```

### Configuring WiFi

```c
#define WIFI_SSID "YourNetwork"
#define WIFI_PASSWORD "YourPassword"
```

---

## Troubleshooting

### BLE Connection Issues

1. Make sure Bluetooth is enabled on your computer
2. Check that the ESP32 is powered and running
3. Verify the device is advertising (check serial monitor)
4. Ensure no other device is connected

### API Connection Issues

1. Check backend is running: `curl http://localhost:8000/api/devices`
2. Verify network connectivity
3. Check firewall settings

### Firmware Upload Issues

1. Press boot button while uploading
2. Check COM port selection
3. Verify USB cable supports data transfer

---

## Best Practices

1. **Always validate temperature data** before uploading
2. **Implement reconnection logic** for BLE drops
3. **Use batch uploads** when possible to reduce network calls
4. **Monitor heap memory** on ESP32
5. **Implement error handling** for all network operations
6. **Use environment variables** for production configuration

---

## Security Considerations

1. Change default WiFi credentials
2. Use HTTPS in production
3. Implement API authentication
4. Secure MongoDB connection
5. Don't commit sensitive credentials

---

## Support

For issues and questions:
- GitHub Issues: https://github.com/temperature-monitor/sdk/issues
- Documentation: https://temperature-monitor-sdk.readthedocs.io
