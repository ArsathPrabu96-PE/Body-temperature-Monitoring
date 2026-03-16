# IoT Body Temperature Monitoring Platform

A complete end-to-end IoT medical temperature monitoring platform that reads human body temperature from a sensor, stores patient information, transmits data via BLE, processes it with a Python SDK, stores it in a cloud database, and displays it in a modern graphical React dashboard.

## System Architecture

```
Human Body
    ↓
MLX90614 Temperature Sensor
    ↓
ESP32 Firmware (MicroPython)
    ↓ BLE
Python BLE SDK
    ↓
FastAPI Backend
    ↓
PostgreSQL Database
    ↓
React Dashboard
```

## Project Structure

```
iot-health-platform/
├── firmware/                   # ESP32 MicroPython firmware
│   └── esp32_temperature_ble/
│       ├── main.py            # Main application
│       ├── config.py          # Configuration
│       ├── mlx90614.py        # MLX90614 driver
│       ├── ssd1306.py         # OLED display driver
│       ├── ble_server.py      # BLE GATT server
│       └── boot.py            # Boot file
│
├── sdk/                       # Python BLE SDK
│   └── python_ble_sdk/
│       ├── device.py          # Main device class
│       ├── ble_client.py      # BLE client
│       ├── device_scanner.py   # Device scanner
│       ├── temperature_reader.py
│       ├── json_formatter.py
│       ├── cloud_uploader.py
│       └── config.py
│
├── backend/                  # FastAPI backend
│   └── fastapi_server/
│       ├── main.py            # FastAPI app
│       ├── config.py          # Configuration
│       ├── database.py        # Database connection
│       ├── models.py          # SQLAlchemy models
│       ├── schemas.py         # Pydantic schemas
│       └── requirements.txt
│
└── dashboard/                # React dashboard
    └── react_iot_dashboard/
        ├── src/
        │   ├── components/    # React components
        │   ├── pages/         # Dashboard page
        │   ├── services/      # API services
        │   ├── styles/        # Theme
        │   ├── config.js      # Configuration
        │   ├── App.js
        │   └── index.js
        └── package.json
```

## Hardware Requirements

### Microcontroller
- ESP32 Development Board

### Sensors and Peripherals
- MLX90614 Infrared Temperature Sensor
- SSD1306 0.96" OLED Display
- Push Button
- 18650 Battery with TP4056 charging module

### Hardware Connections

#### MLX90614 (I2C)
- SDA → GPIO21
- SCL → GPIO22
- VCC → 3.3V
- GND → GND

#### OLED SSD1306 (I2C)
- SDA → GPIO21
- SCL → GPIO22
- VCC → 3.3V
- GND → GND

#### Push Button
- GPIO4 → Button → GND

## Quick Start

### 1. ESP32 Firmware Setup

1. Install MicroPython on ESP32 using MicroPico VS Code extension
2. Copy all files from `firmware/esp32_temperature_ble/` to the ESP32
3. The device will automatically start on power up

### 2. Python BLE SDK Setup

```bash
cd sdk/python_ble_sdk
pip install -r requirements.txt
```

### 3. Backend Setup

```bash
cd backend/fastapi_server
pip install -r requirements.txt

# Create PostgreSQL database
createdb temperature_monitor

# Run the server
uvicorn main:app --reload
```

### 4. React Dashboard Setup

```bash
cd dashboard/react_iot_dashboard
npm install
npm start
```

## Features

### ESP32 Firmware
- MLX90614 temperature sensor driver
- SSD1306 OLED display driver
- BLE GATT server with JSON data broadcasting
- Push button controls (short press: BLE pairing, long press: reset)
- Patient information management
- Automatic temperature reading every 3 seconds

### Python BLE SDK
- Device scanning and discovery
- Automatic connection and reconnection
- Temperature data reading
- JSON data formatting
- Cloud backend upload
- Async/await support

### FastAPI Backend
- Patient registration
- Temperature data upload
- Device management
- Temperature history with pagination
- System statistics
- RESTful API with CORS support

### React Dashboard
- Real-time temperature gauge with animations
- Live temperature chart (Recharts)
- Patient information card
- Device status indicator
- Fever alerts (temperature > 38°C)
- Responsive Material UI design
- Framer Motion animations
- Auto-refresh every 5 seconds

## Design System

The React dashboard includes a comprehensive Design System for maintaining UI consistency across all components.

### Design System Engines

#### 1. Typography Engine (`src/styles/design-system/typography.js`)
Defines font families, sizes, weights, and line heights for consistent text styling across the dashboard.

```javascript
// Typography Configuration
{
  fontFamily: {
    primary: 'Inter, sans-serif',
    display: 'Orbitron, sans-serif',
    body: 'Space Grotesk, sans-serif'
  },
  fontSize: {
    h1: '2.5rem',
    h2: '2rem',
    h3: '1.5rem',
    body: '1rem',
    small: '0.875rem'
  }
}
```

#### 2. Color Engine (`src/styles/design-system/colors.js`)
Centralized color palette with semantic colors for different states (primary, secondary, success, warning, error).

```javascript
// Color Configuration
{
  primary: { main: '#00d4ff', light: '#5ce1e6', dark: '#0099cc' },
  secondary: { main: '#7c4dff', light: '#b47cff', dark: '#3f1dcb' },
  success: { main: '#00e676', light: '#66ffa6', dark: '#00b248' },
  warning: { main: '#ffab00', light: '#ffd740', dark: '#c67c00' },
  error: { main: '#ff1744', light: '#ff616f', dark: '#c4001d' }
}
```

#### 3. Spacing Engine (`src/styles/design-system/spacing.js`)
Consistent spacing scale using a base unit system for margins, paddings, and layout gaps.

```javascript
// Spacing Scale
{
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  xxl: '3rem'      // 48px
}
```

#### 4. Component Library (`src/styles/design-system/components.js`)
Pre-configured component styles for Material UI components including buttons, cards, inputs, and more.

```javascript
// Component Styles
{
  MuiButton: { ... },
  MuiCard: { ... },
  MuiTextField: { ... },
  MuiChip: { ... }
}
```

#### 5. Layout System (`src/styles/design-system/layout.js`)
Grid system configuration, container sizes, and responsive breakpoints for consistent layouts.

```javascript
// Layout Configuration
{
  breakpoints: {
    xs: '0px',
    sm: '600px',
    md: '900px',
    lg: '1200px',
    xl: '1536px'
  },
  containerMaxWidth: '1400px'
}
```

#### 6. UI Consistency Checker (`src/styles/design-system/validator.js`)
Runtime validation tool to ensure components follow design system guidelines.

```javascript
// Validation Functions
validateTypography(element)
validateColors(element)
validateSpacing(element)
validateComponent(element)
```

### New Dashboard Features

#### Futuristic Background (`src/components/FuturisticBackground.js`)
- Multi-layer animated canvas background
- Particle effects with parallax scrolling
- Radial gradient animations
- Responsive to window size

#### Glass Card Component (`src/components/GlassCard.js`)
- Glassmorphism effect with blur
- Multiple theme variants (default, primary, success, warning, error, info)
- Customizable opacity and blur intensity
- Animated borders

#### Patient Management
- Toggle between Dashboard and Patients view
- Patient list with detailed cards
- Real-time temperature monitoring per patient
- Temperature history tracking

#### Enhanced Components
- AI Status Panel with animation
- Live temperature chart with Recharts
- Temperature gauge with real-time updates
- Activity feed with animations
- Notification bell with alerts
- Alert panel for fever warnings

### Project Structure Updates

```
dashboard/react_iot_dashboard/src/
├── components/
│   ├── ActivityFeed.js
│   ├── AIStatusPanel.js
│   ├── AlertPanel.js
│   ├── DeleteConfirmDialog.js
│   ├── DeviceStatus.js
│   ├── FuturisticBackground.js    # NEW: Animated background
│   ├── GlassCard.js               # NEW: Glassmorphism card
│   ├── LiveChart.js
│   ├── NotificationBell.js
│   ├── PatientCard.js
│   ├── TemperatureComparison.js
│   └── TemperatureGauge.js
├── pages/
│   └── Dashboard.js
├── patients/                       # NEW: Patient management
│   ├── index.js
│   ├── PatientCard.js
│   └── PatientList.js
├── services/
│   └── api.js
├── styles/
│   ├── design-system/             # NEW: Design System
│   │   ├── colors.js
│   │   ├── components.js
│   │   ├── index.js
│   │   ├── layout.js
│   │   ├── spacing.js
│   │   ├── typography.js
│   │   └── validator.js
│   └── theme.js
├── App.js
├── config.js
└── index.js
```

## API Endpoints

### POST /api/patient
Register a new patient

### POST /api/temperature
Upload temperature reading

### GET /api/temperature/latest
Get latest temperature

### GET /api/history
Get temperature history

### GET /api/devices
List all devices

### GET /api/stats
Get system statistics

## Configuration

Update configuration files as needed:

- Firmware: `firmware/esp32_temperature_ble/config.py`
- SDK: `sdk/python_ble_sdk/config.py`
- Backend: `backend/fastapi_server/config.py` (or `.env`)
- Dashboard: `dashboard/react_iot_dashboard/src/config.js`

## Technology Stack

### Firmware
- MicroPython

### SDK
- Python 3.8+
- bleak (BLE)
- requests

### Backend
- Python 3.8+
- FastAPI
- SQLAlchemy
- PostgreSQL

### Dashboard
- React 18
- Material UI 5
- Recharts
- Framer Motion

## Latest Updates (March 2026)

### Firmware Migration to PlatformIO
- **Migrated from MicroPython to Arduino Framework** - More robust and faster execution
- **PlatformIO Build System** - Professional embedded development workflow
- **Debug Mode Enabled** - Full debugging support with ESP-Prog
- **Updated Libraries**:
  - Adafruit MLX90614 Library v2.1.6
  - Adafruit SSD1306 v2.5.16
  - NimBLE-Arduino v1.4.3 (BLE)
  - ArduinoJson v6.21.6
- **Flash Optimization** - DIO flash mode, huge_app.csv partition
- **Upload Speed** - 921600 baud for faster firmware uploads

### New Python SDK (temperature_monitor_sdk)
- **PyPI-Ready Package** - Complete Python package structure
- **Professional SDK** - For Python-based BLE clients
- **Firmware Examples** - C++ examples for embedded development
- **Python Examples** - Ready-to-use Python scripts
- **Build & Deploy Scripts** - Automation tools

### Dashboard Enhancements
- **WebSocket Service** - Real-time data streaming
- **TemperatureMonitor SDK** - Seamless backend integration
- **WebSocket.js** - WebSocket client for live updates

### Project Structure Updates

```
firmware/
├── platformio/                    # NEW: Arduino/PlatformIO firmware
│   ├── src/
│   │   └── main.cpp              # Main application (56KB)
│   ├── include/
│   │   ├── config.h              # System configuration
│   │   ├── sensor.h              # MLX90614 driver
│   │   ├── display.h             # SSD1306 driver
│   │   ├── ble_server.h          # BLE GATT server
│   │   └── config.h              # Board configuration
│   └── platformio.ini            # PlatformIO config
└── esp32_temperature_ble/         # Legacy MicroPython version

sdk/
├── python_ble_sdk/               # Original BLE SDK
└── temperature_monitor_sdk/      # NEW: Professional Python SDK
    ├── python/                   # Python client library
    ├── firmware/                  # C++ firmware examples
    ├── examples/                  # Usage examples
    ├── scripts/                   # Build & deploy scripts
    └── setup.py                   # PyPI package

dashboard/react_iot_dashboard/src/
├── services/
│   ├── api.js
│   └── websocket.js              # NEW: WebSocket service
└── config.js                     # Updated configuration
```

### Build & Upload Commands

```bash
# PlatformIO Firmware
cd firmware/platformio
pio run                          # Build
pio run --target upload          # Upload to ESP32
pio device monitor               # Serial monitor

# Python SDK
cd sdk/temperature_monitor_sdk
pip install -e .                 # Install SDK

# Dashboard
cd dashboard/react_iot_dashboard
npm install
npm start
```

### Hardware Configuration (PlatformIO)

| Parameter | Value |
|-----------|-------|
| Board | ESP32 Dev Module |
| Flash | 4MB |
| CPU Speed | 240MHz |
| Upload Speed | 921600 baud |
| Debug Tool | ESP-Prog |
| Partition | huge_app.csv |

---

## Libraries Used in Development

This section lists all libraries and dependencies used across the project components.

### 1. Firmware (PlatformIO/ESP32)

| Library | Version | Purpose |
|---------|---------|---------|
| [Adafruit MLX90614 Library](https://github.com/adafruit/Adafruit_MLX90614) | ^2.1.4 | IR Temperature sensor driver |
| [Adafruit SSD1306](https://github.com/adafruit/Adafruit_SSD1306) | ^2.5.1 | OLED display driver |
| [Adafruit GFX Library](https://github.com/adafruit/Adafruit_GFX_Library) | ^1.11.9 | Graphics library for displays |
| [NimBLE-Arduino](https://github.com/h2zero/NimBLE-Arduino) | ^1.4.1 | BLE/GATT server |
| [ArduinoJson](https://github.com/bblanchon/ArduinoJson) | ^6.21.0 | JSON serialization |

**Build Tool:** PlatformIO 6.1+

### 2. Backend (FastAPI)

| Library | Version | Purpose |
|---------|---------|---------|
| [FastAPI](https://fastapi.tiangolo.com/) | >=0.100.0 | Web framework |
| [Uvicorn](https://www.uvicorn.org/) | >=0.23.0 | ASGI server |
| [PyMongo](https://pymongo.readthedocs.io/) | >=4.0.0 | MongoDB driver |
| [Motor](https://motor.readthedocs.io/) | >=3.3.0 | Async MongoDB driver |
| [SQLAlchemy](https://www.sqlalchemy.org/) | >=2.0.0 | ORM (compatibility) |
| [Pydantic](https://docs.pydantic.dev/) | >=2.0.0 | Data validation |
| [pydantic-settings](https://pydantic-docs.helpmanual.io/) | >=2.0.0 | Settings management |
| [python-dotenv](https://pypi.org/project/python-dotenv/) | >=1.0.0 | Environment variables |
| [fastapi-cors](https://pypi.org/project/fastapi-cors/) | >=0.0.1 | CORS support |

### 3. Dashboard (React)

| Library | Version | Purpose |
|---------|---------|---------|
| [React](https://react.dev/) | ^18.2.0 | UI framework |
| [Material UI](https://mui.com/) | ^5.14.5 | UI component library |
| [@emotion/react](https://emotion.sh/) | ^11.11.1 | CSS-in-JS styling |
| [Framer Motion](https://www.framer.com/motion/) | ^10.16.2 | Animations |
| [Recharts](https://recharts.org/) | ^2.8.0 | Charts and graphs |
| [React Scripts](https://github.com/facebook/create-react-app) | 5.0.1 | Build tooling |

### 4. Python BLE SDK

| Library | Version | Purpose |
|---------|---------|---------|
| [Bleak](https://bleak.readthedocs.io/) | >=0.20.0 | BLE client |
| [Requests](https://docs.python-requests.org/) | >=2.28.0 | HTTP client |
| [typing-extensions](https://typing-extensions.readthedocs.io/) | >=4.0.0 | Type hints |

### 5. Temperature Monitor SDK (PyPI)

| Library | Version | Purpose |
|---------|---------|---------|
| [Bleak](https://bleak.readthedocs.io/) | >=0.20.0 | BLE client |
| [Requests](https://docs.python-requests.org/) | >=2.31.0 | HTTP client |
| [PyMongo](https://pymongo.readthedocs.io/) | >=4.3.0 | MongoDB driver |
| [Pydantic](https://docs.pydantic.dev/) | >=2.0.0 | Data validation |
| [asyncio-mqtt](https://github.com/sbtinstruments/asyncio-mqtt) | >=0.16.0 | MQTT client |
| [pyserial](https://pyserial.readthedocs.io/) | >=3.5 | Serial communication |
| [orjson](https://github.com/ijl/orjson) | >=3.9.0 | Fast JSON |
| [python-dateutil](https://dateutil.readthedocs.io/) | >=2.8.0 | DateTime handling |
| [colorlog](https://pypi.org/project/colorlog/) | >=6.7.0 | Colored logging |

---

## Security Configuration

**IMPORTANT:** This project contains sensitive configuration files. Follow these steps before deploying:

### 1. Firmware Configuration

Copy the template and configure your credentials:

```bash
# In firmware/platformio/include/
cp config.example.h config.h
# Edit config.h with your WiFi and server settings
```

### 2. Backend Configuration

Create a `.env` file in `backend/fastapi_server/`:

```env
# MongoDB Atlas Connection
DATABASE_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=temperature_monitoring

# Server Settings
HOST=0.0.0.0
PORT=8002
```

### 3. Dashboard Configuration

The dashboard uses environment variables or defaults to localhost. Update `src/config.js` for production.

### Files to NEVER commit:

- `firmware/platformio/include/config.h` - Contains WiFi credentials
- `backend/fastapi_server/.env` - Contains database credentials
- `*.db` - Local database files

---

## License

MIT License
