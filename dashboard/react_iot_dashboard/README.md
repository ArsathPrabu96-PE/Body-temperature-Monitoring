# React IoT Temperature Dashboard

## Overview

Modern React dashboard for monitoring body temperature from ESP32 devices in real-time.

## Features

- Real-time temperature monitoring
- Live temperature gauge with animated visuals
- Temperature history charts
- Patient information management
- BLE device connection status
- Fever alerts (temperature > 38°C)
- Modern, responsive UI with Material UI
- Smooth animations with Framer Motion

## Requirements

- Node.js 18+
- npm or yarn

## Installation

```bash
npm install
```

## Running the Dashboard

```bash
npm start
```

The dashboard will be available at http://localhost:3000

## Configuration

Update the API base URL in `src/config.js` to point to your backend server.

## Project Structure

```
react_iot_dashboard/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── TemperatureGauge.js
│   │   ├── LiveChart.js
│   │   ├── PatientCard.js
│   │   ├── DeviceStatus.js
│   │   └── AlertPanel.js
│   ├── pages/
│   │   └── Dashboard.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── theme.js
│   ├── config.js
│   ├── App.js
│   └── index.js
└── package.json
```

## API Endpoints Used

- `GET /api/temperature/latest` - Get latest temperature
- `GET /api/history` - Get temperature history
- `GET /api/devices` - List devices
- `POST /api/patient` - Register patient

## Dashboard Features

### Temperature Gauge
- Circular gauge showing current temperature
- Color-coded: Green (normal), Yellow (elevated), Red (fever)
- Animated needle movement

### Live Chart
- Real-time line chart of temperature readings
- Last 20 readings displayed
- Zoom and pan enabled

### Patient Card
- Display patient information
- Edit patient details

### Device Status
- BLE connection indicator
- Device online/offline status
- Last seen timestamp

### Alert Panel
- Fever alerts when temperature >= 38°C
- Alert history
