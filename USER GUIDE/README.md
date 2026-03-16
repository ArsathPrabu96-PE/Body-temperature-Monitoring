# IoT Body Temperature Monitoring System - User Guide

## Version: 2.0.0

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technologies & Languages](#technologies--languages)
3. [Libraries & Dependencies](#libraries--dependencies)
4. [Components](#components)
5. [System Architecture](#system-architecture)
6. [Connection Diagram](#connection-diagram)
7. [Database](#database)
8. [Working Principle](#working-principle)
9. [Future Updates](#future-updates)
10. [Troubleshooting](#troubleshooting)

---

## Project Overview

The **IoT Body Temperature Monitoring System** is a comprehensive health monitoring solution that enables real-time body temperature tracking of multiple patients using IoT devices. The system consists of:

- **ESP32-based Temperature Gun** with MLX90614 infrared sensor
- **React Dashboard** for real-time monitoring
- **FastAPI Backend** for data processing and storage
- **MongoDB Database** for persistent storage

---

## Technologies & Languages

### Programming Languages

| Language | Purpose | Version |
|----------|---------|---------|
| **C++** | ESP32 Firmware | C++17 |
| **Python** | Backend API | Python 3.11+ |
| **JavaScript** | Frontend Dashboard | ES6+ |
| **HTML/CSS** | Web UI | HTML5, CSS3 |

### Frameworks & Platforms

| Framework | Purpose | Version |
|-----------|---------|---------|
| **Arduino** | ESP32 Firmware Framework | 2.0.0+ |
| **FastAPI** | Python Backend | 0.100.0+ |
| **React** | Frontend Framework | 18.2.0+ |
| **Material UI** | React Component Library | 5.x |
| **PlatformIO** | ESP32 Build System | 6.1.19 |

---

## Libraries & Dependencies

### ESP32 Firmware (C++)

| Library | Purpose | Version |
|---------|---------|---------|
| Adafruit MLX90614 | Temperature Sensor Driver | 2.1.4+ |
| Adafruit SSD1306 | OLED Display Driver | 2.5.1+ |
| Adafruit GFX Library | Graphics Library | 1.11.9+ |
| NimBLE-Arduino | BLE Communication | 1.4.1+ |
| ArduinoJson | JSON Parsing | 6.21.0+ |
| WiFi | ESP32 WiFi | Built-in |
| HTTPClient | HTTP Requests | Built-in |

### Backend (Python)

| Package | Purpose | Version |
|---------|---------|---------|
| FastAPI | Web Framework | 0.100.0+ |
| Uvicorn | ASGI Server | 0.23.0+ |
| Pymongo | MongoDB Driver | 4.5.0+ |
| Pydantic | Data Validation | 2.0.0+ |
| Python-dotenv | Environment Variables | 1.0.0+ |
| CORS | Cross-Origin Support | 5.0.0+ |

### Frontend (JavaScript/React)

| Package | Purpose | Version |
|---------|---------|---------|
| React | UI Framework | 18.2.0+ |
| MUI (Material UI) | Component Library | 5.x |
| Framer Motion | Animations | 10.x |
| Recharts | Charts & Graphs | 2.x |
| Axios | HTTP Client | 1.x |
| React Router | Navigation | 6.x |

---

## Components

### 1. Hardware Components

#### ESP32 Temperature Gun
- **Microcontroller**: ESP32 Dual-Core 240MHz
- **Flash Memory**: 4MB
- **RAM**: 320KB
- **WiFi**: 2.4GHz 802.11 b/g/n
- **Bluetooth**: BLE 4.2

#### MLX90614 Infrared Temperature Sensor
- **Measurement Range**: -70°C to +380°C
- **Accuracy**: ±0.5°C
- **Field of View**: 90°
- **I2C Address**: 0x5A
- **Response Time**: 1 second

#### SSD1306 OLED Display
- **Resolution**: 128x64 pixels
- **Color**: Monochrome (White)
- **I2C Address**: 0x3C
- **Communication**: I2C

#### Control Buttons
- **GPIO 4**: Next Patient Button
- **GPIO 5**: Previous Patient Button
- **GPIO 14**: Temperature Trigger (Press & Hold)
- **GPIO 13**: Status LED
- **GPIO 12**: Buzzer
- **GPIO 15**: Fever Indicator LED

### 2. Software Components

#### Backend API Endpoints

```
GET    /api/patients              - Get all patients
POST   /api/patients              - Register new patient
GET    /api/patient/{device_id}   - Get patient by device
GET    /api/temperature           - Get temperature history
POST   /api/temperature           - Submit temperature reading
GET    /api/temperature/latest   - Get latest temperature
GET    /api/temperature/stats     - Get temperature statistics
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      IoT TEMPERATURE MONITOR                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │   ESP32      │     │   Backend    │     │   Frontend   │   │
│  │  Device      │────▶│   FastAPI    │◀────│   React      │   │
│  │              │     │   Server     │     │   Dashboard  │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│        │                     │                     │           │
│        │                     │                     │           │
│        ▼                     ▼                     ▼           │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │ MLX90614     │     │   MongoDB    │     │   Browser    │   │
│  │ Sensor       │     │  Database    │     │   Display    │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Temperature Reading**: 
   - User presses sensor button → MLX90614 reads temperature → ESP32 processes data
   
2. **Data Upload**:
   - ESP32 sends data via WiFi → FastAPI receives → MongoDB stores
   
3. **Dashboard Update**:
   - React polls API → Receives data → Updates UI with animations

---

## Connection Diagram

### ESP32 Pin Connections

```
ESP32 Dev Module
├── I2C Bus (SDA/SCL)
│   ├── SDA → GPIO 21
│   └── SCL → GPIO 22
│
├── MLX90614 Sensor
│   └── I2C Address: 0x5A
│
├── SSD1306 OLED Display
│   └── I2C Address: 0x3C
│
├── Control Buttons (Pull-up to 3.3V)
│   ├── GPIO 4  → Next Patient Button
│   ├── GPIO 5  → Previous Patient Button
│   └── GPIO 14 → Sensor Trigger Button
│
└── Output Devices
    ├── GPIO 13 → Status LED
    ├── GPIO 12 → Buzzer
    └── GPIO 15 → Fever LED
```

### Power Supply

- **Voltage**: 5V USB or 3.3V/5V External
- **Current**: 500mA minimum recommended

---

## Database

### MongoDB Collections

#### patients Collection
```json
{
  "_id": "ObjectId",
  "device_id": "ESP32_TEMP8475",
  "name": "John Doe",
  "age": 30,
  "gender": "Male",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### temperatures Collection
```json
{
  "_id": "ObjectId",
  "device_id": "ESP32_TEMP8475",
  "patient_name": "John Doe",
  "patient_age": 30,
  "patient_gender": "Male",
  "temperature": 36.5,
  "unit": "C",
  "timestamp": "2024-01-01T12:00:00Z",
  "source": "esp32"
}
```

---

## Working Principle

### 1. Device Initialization
- ESP32 boots up → Initializes I2C → Connects to WiFi → Syncs NTP time

### 2. Patient Management
- Fetches patient list from backend → Stores locally → Allows cycling through patients

### 3. Temperature Measurement
1. User selects patient using buttons
2. Press and hold sensor button (GPIO 14)
3. LED turns ON indicating sensing in progress
4. Sensor takes readings for 5 seconds (10 readings)
5. Average temperature calculated
6. LED turns OFF, Buzzer beeps
7. Temperature uploaded to backend
8. Display updates with new reading
9. Fever LED activates if temperature > 37.5°C

### 4. Data Synchronization
- Real-time polling every 10 seconds
- Automatic WiFi reconnection
- Offline buffering when WiFi unavailable
- Auto-flush when connection restored

---

## Future Updates

### Planned Features (v2.1.0)
- [ ] Cloud Dashboard (AWS/Azure)
- [ ] Mobile App (iOS/Android)
- [ ] SMS/Email Alerts
- [ ] Multi-language Support
- [ ] PDF Report Generation
- [ ] Patient History Charts

### Planned Features (v3.0.0)
- [ ] AI-based Health Prediction
- [ ] Integration with Hospital HIS
- [ ] Wearable Device Support
- [ ] Real-time Location Tracking
- [ ] Voice Assistant Integration

### Planned Hardware (v3.0.0)
- [ ] ESP32-S3 with Camera
- [ ] WiFi 6 Support
- [ ] Larger OLED Display
- [ ] Rechargeable Battery
- [ ] GPS Module

---

## Troubleshooting

### Common Issues

#### 1. WiFi Connection Failed
- **Solution**: Check SSID/password, ensure 2.4GHz network
- **Note**: ESP32 doesn't support 5GHz WiFi

#### 2. Sensor Not Found
- **Solution**: Check I2C connections (SDA/SCL)
- **Verify**: Run I2C scanner in firmware

#### 3. Serial Port Busy
- **Solution**: Close Arduino IDE/PlatformIO Serial Monitor
- **Command**: Kill any Python serial_monitor.py processes

#### 4. Temperature Reading Invalid
- **Solution**: Ensure sensor points at forehead (2-5cm distance)
- **Check**: Ambient temperature range (15-35°C)

#### 5. Backend Not Responding
- **Solution**: Check server IP in config.h
- **Verify**: MongoDB connection string

---

## Support & Contact

For issues and questions:
- Email: support@healthtemp.local
- GitHub: https://github.com/arshathprabhu/body-temperature-monitoring
- Documentation: https://docs.healthtemp.local

---

## License

MIT License - See LICENSE file for details

---

**Version**: 2.0.0  
**Last Updated**: 2024  
**Author**: Arshath Prabhu
