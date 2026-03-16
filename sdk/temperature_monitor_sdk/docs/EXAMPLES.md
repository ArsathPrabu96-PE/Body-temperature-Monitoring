# Examples

## Temperature Monitor SDK v1.0.0

This document provides practical examples for using the Temperature Monitor SDK.

---

## Python Examples

### Example 1: Basic Temperature Reading

Read temperature from a single device:

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def main():
    device = TemperatureDevice()
    
    # Scan for devices
    print("Scanning for devices...")
    devices = await device.scan()
    
    if devices:
        # Connect to first device
        print(f"Connecting to {devices[0]['name']}...")
        if await device.connect(devices[0]['address']):
            # Read temperature
            data = await device.read_temperature()
            print(f"Temperature: {data['temperature']}°C")
            print(f"Patient: {data.get('name', 'Unknown')}")
            
            await device.disconnect()
    else:
        print("No devices found")

asyncio.run(main())
```

### Example 2: Continuous Monitoring

Monitor temperature continuously with callbacks:

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def monitor():
    device = TemperatureDevice()
    
    # Define callback
    def on_temperature(data):
        temp = data['temperature']
        status = "NORMAL" if temp < 38 else "FEVER"
        print(f"[{data['timestamp']}] {data['name']}: {temp}°C - {status}")
    
    device.on_temperature = on_temperature
    
    # Connect
    await device.connect("AA:BB:CC:DD:EE:FF")
    
    # Start monitoring
    print("Starting monitoring...")
    await device.start_monitoring(interval=5)
    
    # Run for 1 minute
    await asyncio.sleep(60)
    
    # Stop and disconnect
    device.stop_monitoring()
    await device.disconnect()

asyncio.run(monitor())
```

### Example 3: Upload to Cloud

Read and automatically upload to backend:

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def upload_example():
    # Configure for your backend
    from temperature_monitor_sdk import SDKConfig
    config = SDKConfig(
        api_base_url="http://localhost:8000/api"
    )
    
    device = TemperatureDevice(config)
    
    # Connect
    await device.connect()
    
    # Read and upload
    data = await device.read_temperature()
    if data:
        success = await device.send_to_cloud(data)
        print(f"Upload: {'Success' if success else 'Failed'}")
    
    await device.disconnect()

asyncio.run(upload_example())
```

### Example 4: Multiple Devices

Manage multiple temperature devices:

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def multi_device():
    device = TemperatureDevice()
    
    # Scan for all devices
    devices = await device.scan()
    print(f"Found {len(devices)} devices")
    
    # Monitor each device
    for d in devices:
        print(f"\nConnecting to {d['name']}...")
        await device.connect(d['address'])
        
        data = await device.read_temperature()
        if data:
            print(f"  Temperature: {data['temperature']}°C")
        
        await device.disconnect()
        await asyncio.sleep(1)

asyncio.run(multi_device())
```

### Example 5: Using Device Scanner

Low-level device scanning:

```python
import asyncio
from temperature_monitor_sdk import DeviceScanner

async def scan():
    scanner = DeviceScanner()
    
    # Scan for devices
    print("Scanning...")
    devices = await scanner.scan_devices(timeout=10)
    
    # Filter by name
    for device in devices:
        if "HealthTemp" in device['name']:
            print(f"Found: {device['name']} at {device['address']}")
            print(f"  RSSI: {device['rssi']}")

asyncio.run(scan())
```

### Example 6: Cloud Uploader

Direct API usage without BLE:

```python
from temperature_monitor_sdk import CloudUploader

# Upload directly
uploader = CloudUploader()

data = {
    "device_id": "TEST_001",
    "patient_name": "Test Patient",
    "patient_age": 25,
    "patient_gender": "Male",
    "temperature": 36.5,
    "unit": "C"
}

success = uploader.upload_temperature(data)
print(f"Upload: {'Success' if success else 'Failed'}")

# Get history
history = uploader.get_temperature_history(limit=10)
for record in history:
    print(f"{record['timestamp']}: {record['temperature']}°C")
```

---

## Firmware Examples

### Basic Temperature Reading

See `examples/firmware/basic_reading.cpp`

```cpp
#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MLX90614.h>

Adafruit_MLX90614 mlx = Adafruit_MLX90614();

void setup() {
    Serial.begin(115200);
    Wire.begin(21, 22);  // SDA, SCL
    mlx.begin(0x5A);
}

void loop() {
    float temp = mlx.readObjectTempC();
    Serial.printf("Temperature: %.1f C\n", temp);
    delay(1000);
}
```

---

## REST API Examples

### Using curl

```bash
# Upload temperature
curl -X POST http://localhost:8000/api/temperature \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "ESP32_001",
    "patient_name": "John",
    "temperature": 36.5
  }'

# Get patients
curl http://localhost:8000/api/patients

# Get history
curl "http://localhost:8000/api/history?limit=50"
```

### Using Python requests

```python
import requests

BASE_URL = "http://localhost:8000/api"

# Upload
data = {
    "device_id": "ESP32_001",
    "patient_name": "John",
    "temperature": 36.5
}
r = requests.post(f"{BASE_URL}/temperature", json=data)
print(r.json())

# Get history
r = requests.get(f"{BASE_URL}/history", params={"limit": 10})
print(r.json())
```

---

## JavaScript Examples

### Using fetch API

```javascript
const API_URL = 'http://localhost:8000/api';

// Upload temperature
async function uploadTemperature(data) {
    const response = await fetch(`${API_URL}/temperature`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
}

// Get patients
async function getPatients() {
    const response = await fetch(`${API_URL}/patients`);
    return response.json();
}
```

---

## Dashboard Integration

### Connecting to WebSocket

```javascript
// Real-time updates via WebSocket
const ws = new WebSocket('ws://localhost:8000/ws/temperature');

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('Temperature update:', data.temperature);
};
```

---

## Error Handling Example

```python
import asyncio
from temperature_monitor_sdk import TemperatureDevice

async def safe_read():
    device = TemperatureDevice()
    
    try:
        await device.connect()
        data = await device.read_temperature()
        
        if data and data.get('temperature'):
            print(f"Temperature: {data['temperature']}°C")
        else:
            print("Invalid temperature reading")
            
    except ConnectionError as e:
        print(f"Connection failed: {e}")
    except TimeoutError as e:
        print(f"Read timeout: {e}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        await device.disconnect()

asyncio.run(safe_read())
```

---

## Configuration Examples

### Development Configuration

```python
from temperature_monitor_sdk import SDKConfig

config = SDKConfig(
    api_base_url="http://localhost:8000/api",
    api_timeout=30,
    scan_timeout=15,
    log_level="DEBUG"
)
```

### Production Configuration

```python
from temperature_monitor_sdk import SDKConfig

config = SDKConfig(
    api_base_url="https://api.production.com/api",
    api_key="your-api-key",
    api_timeout=10,
    scan_timeout=5,
    log_level="WARNING",
    retry_attempts=5
)
```

### Environment Variables

```bash
export API_BASE_URL="https://api.example.com"
export API_TIMEOUT="30"
export LOG_LEVEL="INFO"
export DATABASE_URL="mongodb://localhost:27017"
```
