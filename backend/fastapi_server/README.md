# FastAPI Backend for IoT Temperature Monitoring

## Overview

RESTful API backend for storing and retrieving temperature monitoring data from ESP32 devices.

## Requirements

- Python 3.8+
- FastAPI
- SQLAlchemy
- PostgreSQL

## Installation

```bash
pip install -r requirements.txt
```

## Database Setup

Make sure PostgreSQL is running and create a database:

```sql
CREATE DATABASE temperature_monitor;
```

Update the database URL in `config.py` if needed.

## Running the Server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### POST /api/patient
Register a new patient

Request:
```json
{
  "name": "John Doe",
  "age": 32,
  "gender": "Male",
  "device_id": "ESP32_TEMP01"
}
```

Response:
```json
{
  "id": 1,
  "name": "John Doe",
  "age": 32,
  "gender": "Male",
  "device_id": "ESP32_TEMP01"
}
```

### POST /api/temperature
Upload temperature reading

Request:
```json
{
  "device_id": "ESP32_TEMP01",
  "patient_name": "John Doe",
  "patient_age": 32,
  "patient_gender": "Male",
  "temperature": 36.8,
  "unit": "C",
  "timestamp": "2024-01-15T10:30:00"
}
```

Response:
```json
{
  "id": 1,
  "device_id": "ESP32_TEMP01",
  "temperature": 36.8,
  "timestamp": "2024-01-15T10:30:00"
}
```

### GET /api/devices
List all registered devices

### GET /api/history
Get temperature history

Query parameters:
- `device_id`: Filter by device ID
- `patient_id`: Filter by patient ID
- `limit`: Maximum number of records (default: 100)
- `offset`: Offset for pagination (default: 0)

## Project Structure

```
fastapi_server/
├── main.py           # FastAPI application
├── config.py         # Configuration
├── models.py         # SQLAlchemy models
├── schemas.py        # Pydantic schemas
├── database.py       # Database connection
├── routers/          # API routes
│   ├── patients.py
│   ├── temperature.py
│   └── devices.py
└── requirements.txt
```
