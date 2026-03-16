# API Reference

## Temperature Monitor SDK v1.0.0

This document provides detailed API documentation for the Temperature Monitor SDK.

---

## Python SDK

### Core Classes

#### SDKConfig

Central configuration class for the SDK.

```python
from temperature_monitor_sdk import SDKConfig

config = SDKConfig(
    api_base_url="http://localhost:8000/api",
    api_timeout=30,
    scan_timeout=10,
    fever_threshold=38.0,
    normal_temp_min=36.0,
    normal_temp_max=37.5
)
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `api_base_url` | str | "http://localhost:8000/api" | Backend API URL |
| `api_timeout` | int | 30 | Request timeout in seconds |
| `scan_timeout` | int | 10 | BLE scan timeout in seconds |
| `fever_threshold` | float | 38.0 | Fever temperature threshold (°C) |
| `normal_temp_min` | float | 36.0 | Minimum normal temperature (°C) |
| `normal_temp_max` | float | 37.5 | Maximum normal temperature (°C) |
| `service_uuid` | str | BLE_SERVICE_UUID | BLE service UUID |
| `characteristic_uuid` | str | BLE_CHARACTERISTIC_UUID | BLE characteristic UUID |

#### TemperatureDevice

Main class for temperature monitoring.

```python
from temperature_monitor_sdk import TemperatureDevice

device = TemperatureDevice(config)
```

**Methods:**

##### `scan() -> List[Dict]`

Scan for available BLE devices.

```python
devices = await device.scan()
```

**Returns:** List of device information dictionaries containing:
- `name`: Device name
- `address`: MAC address
- `rssi`: Signal strength

##### `connect(device_address: str = None) -> bool`

Connect to a BLE device.

```python
success = await device.connect("AA:BB:CC:DD:EE:FF")
```

**Parameters:**
- `device_address`: MAC address of device (optional, auto-scans if not provided)

**Returns:** `True` if connected successfully

##### `read_temperature() -> Optional[Dict]`

Read current temperature from connected device.

```python
data = await device.read_temperature()
# {'device_id': '...', 'temperature': 36.5, 'name': 'John', ...}
```

**Returns:** Temperature data dictionary or `None` if failed

##### `send_to_cloud(data: Dict) -> bool`

Upload temperature data to cloud backend.

```python
result = await device.send_to_cloud(data)
```

**Parameters:**
- `data`: Temperature data dictionary

**Returns:** `True` if upload successful

##### `start_monitoring(interval: int = 5)`

Start continuous temperature monitoring.

```python
async def on_temp(data):
    print(f"Temperature: {data['temperature']}°C")

device.on_temperature = on_temp
await device.start_monitoring(interval=5)
```

**Parameters:**
- `interval`: Reading interval in seconds

##### `stop_monitoring()`

Stop continuous monitoring.

```python
device.stop_monitoring()
```

#### BLEClient

Low-level BLE communication client.

```python
from temperature_monitor_sdk import BLEClient

client = BLEClient(config)
```

**Methods:**

##### `scan(timeout: int = 10) -> List`

Scan for BLE devices.

##### `connect(device_address: str) -> bool`

Connect to device.

##### `read_characteristic() -> Optional[bytes]`

Read raw data from BLE characteristic.

##### `write_characteristic(data: bytes) -> bool`

Write data to BLE characteristic.

##### `start_notifications(callback: Callable)`

Start receiving notifications.

##### `stop_notifications()`

Stop receiving notifications.

---

## REST API

### Base URL

```
http://localhost:8000/api
```

### Endpoints

#### Temperature

##### POST /api/temperature

Upload temperature reading.

**Request Body:**
```json
{
  "device_id": "ESP32_TEMP001",
  "patient_name": "John Doe",
  "patient_age": 30,
  "patient_gender": "Male",
  "temperature": 36.5,
  "unit": "C",
  "timestamp": "2024-01-01T12:00:00"
}
```

**Response:**
```json
{
  "id": "unique_id",
  "status": "success"
}
```

#### Patients

##### GET /api/patients

Get all patients.

**Response:**
```json
[
  {
    "id": "patient_id",
    "name": "John Doe",
    "age": 30,
    "gender": "Male"
  }
]
```

##### POST /api/patient

Register new patient.

**Request Body:**
```json
{
  "name": "John Doe",
  "age": 30,
  "gender": "Male"
}
```

##### GET /api/patient/{id}

Get patient details.

##### PUT /api/patient/{id}

Update patient.

##### DELETE /api/patient/{id}

Delete patient.

#### Devices

##### GET /api/devices

Get all registered devices.

##### POST /api/device

Register new device.

#### History

##### GET /api/history

Get temperature history.

**Query Parameters:**
- `device_id`: Filter by device
- `patient_id`: Filter by patient
- `limit`: Maximum records (default: 100)

---

## Data Formats

### Temperature Data

```json
{
  "device_id": "string",
  "patient_name": "string",
  "patient_age": "number",
  "patient_gender": "string",
  "temperature": "number",
  "unit": "string (C/F)",
  "timestamp": "ISO8601 string"
}
```

### Device Info

```json
{
  "name": "string",
  "address": "string (MAC)",
  "rssi": "number",
  "is_connectable": "boolean"
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Internal Server Error |
| 503 | Service Unavailable |
