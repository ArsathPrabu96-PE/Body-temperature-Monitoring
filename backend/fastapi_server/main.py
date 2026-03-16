"""
FastAPI Main Application - MongoDB Version
"""

from fastapi import FastAPI, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from datetime import datetime
from typing import Optional, Dict, List
from bson import ObjectId
import sys
import os
import json
import asyncio
from collections import defaultdict

# Add the parent directory to the path to allow imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import settings
from database import get_db, init_db, close_db
from models import Patient, TemperatureLog, Device
from schemas import (
    PatientCreate, PatientResponse, PatientDeleteResponse,
    TemperatureCreate, TemperatureResponse,
    DeviceResponse, TemperatureHistoryResponse,
    TemperatureComparisonResponse
)

# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description=settings.API_DESCRIPTION
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================== WEBSOCKET CONNECTION MANAGER ==================
class ConnectionManager:
    """Manages WebSocket connections for real-time updates"""
    
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = defaultdict(list)
    
    async def connect(self, websocket: WebSocket, channel: str = "default"):
        """Connect a WebSocket client to a specific channel"""
        await websocket.accept()
        self.active_connections[channel].append(websocket)
    
    def disconnect(self, websocket: WebSocket, channel: str = "default"):
        """Disconnect a WebSocket client from a channel"""
        if websocket in self.active_connections[channel]:
            self.active_connections[channel].remove(websocket)
    
    async def broadcast(self, message: dict, channel: str = "default"):
        """Broadcast a message to all clients in a channel"""
        disconnected = []
        for connection in self.active_connections[channel]:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        
        # Clean up disconnected clients
        for conn in disconnected:
            self.disconnect(conn, channel)
    
    async def broadcast_to_all(self, message: dict):
        """Broadcast a message to all connected clients"""
        for channel in self.active_connections:
            await self.broadcast(message, channel)

# Global connection manager
manager = ConnectionManager()


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    await init_db()


@app.on_event("shutdown")
async def shutdown_event():
    """Close database on shutdown"""
    await close_db()


# Root endpoint
@app.get("/")
def read_root():
    """Root endpoint"""
    return {
        "name": settings.API_TITLE,
        "version": settings.API_VERSION,
        "status": "running"
    }


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


# ================== WEBSOCKET ENDPOINTS ==================

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time temperature updates.
    Clients connect to receive live temperature data without polling.
    """
    await websocket.accept()
    channel = "default"
    manager.active_connections[channel].append(websocket)
    try:
        while True:
            # Keep connection alive and handle incoming messages
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                # Handle subscription to specific channels (e.g., device_id)
                if message.get("type") == "subscribe":
                    channel = message.get("channel", "default")
                    # Just change channel membership - don't reconnect
                    if websocket in manager.active_connections["default"]:
                        manager.active_connections["default"].remove(websocket)
                    manager.active_connections[channel].append(websocket)
                    await websocket.send_json({
                        "type": "subscribed",
                        "channel": channel
                    })
                elif message.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
            except json.JSONDecodeError:
                pass
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        # Clean up on disconnect
        for ch in manager.active_connections:
            if websocket in manager.active_connections[ch]:
                manager.active_connections[ch].remove(websocket)


@app.websocket("/ws/temperature")
async def websocket_temperature(websocket: WebSocket):
    """
    WebSocket endpoint specifically for temperature updates.
    Subscribes to temperature data broadcasts.
    """
    await manager.connect(websocket, "temperature")
    try:
        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                if message.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "temperature")


# ================== SSE ENDPOINTS ==================

async def sse_event_generator(event_type: str, data: dict) -> str:
    """Generate SSE formatted message"""
    return f"event: {event_type}\ndata: {json.dumps(data)}\n\n"


@app.get("/sse/temperature")
async def sse_temperature():
    """
    Server-Sent Events endpoint for temperature updates.
    Alternative to WebSocket for simpler real-time updates.
    """
    async def event_stream():
        # Create a queue for this client
        queue = asyncio.Queue()
        
        # Store connection info
        channel = "temperature"
        manager.active_connections[channel].append(queue)
        
        try:
            # Send initial connection message
            yield await sse_event_generator("connected", {"status": "connected", "channel": channel})
            
            # Keep connection alive and send updates
            while True:
                try:
                    # Wait for message with timeout to allow heartbeat
                    message = await asyncio.wait_for(queue.get(), timeout=30)
                    yield await sse_event_generator("temperature", message)
                except asyncio.TimeoutError:
                    # Send heartbeat
                    yield await sse_event_generator("heartbeat", {"timestamp": datetime.utcnow().isoformat()})
        except asyncio.CancelledError:
            pass
        finally:
            if queue in manager.active_connections[channel]:
                manager.active_connections[channel].remove(queue)
    
    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.get("/sse")
async def sse_events():
    """
    General SSE endpoint for all real-time updates.
    """
    async def event_stream():
        queue = asyncio.Queue()
        channel = "default"
        manager.active_connections[channel].append(queue)
        
        try:
            yield await sse_event_generator("connected", {"status": "connected"})
            
            while True:
                try:
                    message = await asyncio.wait_for(queue.get(), timeout=30)
                    yield await sse_event_generator("update", message)
                except asyncio.TimeoutError:
                    yield await sse_event_generator("heartbeat", {"timestamp": datetime.utcnow().isoformat()})
        except asyncio.CancelledError:
            pass
        finally:
            if queue in manager.active_connections[channel]:
                manager.active_connections[channel].remove(queue)
    
    return StreamingResponse(event_stream(), media_type="text/event-stream")


# ================== PATIENT ROUTES ==================

@app.post("/api/patient", response_model=PatientResponse, tags=["patients"])
async def create_patient(patient: PatientCreate, db=Depends(get_db)):
    """Register or update a patient"""
    patients = db.patients
    
    # Check if device already registered (including soft-deleted)
    try:
        existing = await patients.find_one({"device_id": patient.device_id})
    except Exception as e:
        print(f"Error finding patient: {e}")
        existing = None
    
    if existing and not existing.get("is_deleted", False):
        # Update existing patient
        update_data = {
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender,
            "nationality": patient.nationality,
            "phone": patient.phone,
            "address": patient.address,
            "medical_notes": patient.medical_notes,
            "updated_at": datetime.utcnow()
        }
        await patients.update_one(
            {"device_id": patient.device_id, "is_deleted": False},
            {"$set": update_data}
        )
        updated = await patients.find_one({"device_id": patient.device_id, "is_deleted": False})
        updated["id"] = str(updated.pop("_id"))
        return updated
    
    # If exists but is deleted, restore it
    if existing and existing.get("is_deleted", False):
        update_data = {
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender,
            "nationality": patient.nationality,
            "phone": patient.phone,
            "address": patient.address,
            "medical_notes": patient.medical_notes,
            "is_deleted": False,
            "deleted_at": None,
            "updated_at": datetime.utcnow()
        }
        await patients.update_one(
            {"device_id": patient.device_id},
            {"$set": update_data}
        )
        updated = await patients.find_one({"device_id": patient.device_id})
        updated["id"] = str(updated.pop("_id"))
        return updated
    
    # Double-check: if somehow still exists (race condition), update instead of insert
    try:
        existing_check = await patients.find_one({"device_id": patient.device_id})
        if existing_check:
            # Update instead of insert
            update_data = {
                "name": patient.name,
                "age": patient.age,
                "gender": patient.gender,
                "nationality": patient.nationality,
                "phone": patient.phone,
                "address": patient.address,
                "medical_notes": patient.medical_notes,
                "updated_at": datetime.utcnow()
            }
            await patients.update_one(
                {"device_id": patient.device_id},
                {"$set": update_data}
            )
            updated = await patients.find_one({"device_id": patient.device_id})
            updated["id"] = str(updated.pop("_id"))
            return updated
    except Exception as e:
        print(f"Error in double-check: {e}")
    
    # Create patient
    now = datetime.utcnow()
    db_patient = {
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "device_id": patient.device_id,
        "nationality": patient.nationality,
        "phone": patient.phone,
        "address": patient.address,
        "medical_notes": patient.medical_notes,
        "created_at": now,
        "updated_at": now,
        "is_deleted": False,
        "deleted_at": None,
        "temperature": None,
        "new_temperature": None,
        "last_temp_timestamp": None
    }
    
    result = await patients.insert_one(db_patient)
    db_patient["_id"] = result.inserted_id
    db_patient["id"] = str(db_patient.pop("_id"))
    
    # Also register/update device
    devices = db.devices
    device = await devices.find_one({"device_id": patient.device_id})
    if not device:
        await devices.insert_one({
            "device_id": patient.device_id,
            "name": patient.name,
            "status": "active",
            "last_seen": datetime.utcnow(),
            "created_at": datetime.utcnow()
        })
    
    return db_patient


@app.get("/api/patient/{device_id}", response_model=PatientResponse, tags=["patients"])
async def get_patient(device_id: str, db=Depends(get_db)):
    """Get patient by device ID"""
    patient = await db.patients.find_one({"device_id": device_id, "is_deleted": False})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    patient["id"] = str(patient.pop("_id"))
    return patient


@app.get("/api/patients", response_model=list[PatientResponse], tags=["patients"])
async def list_patients(skip: int = 0, limit: int = 100, db=Depends(get_db)):
    """List all patients (excludes soft-deleted patients) - sorted alphabetically by name"""
    patients = []
    async for patient in db.patients.find({"is_deleted": False}).skip(skip).limit(limit).sort("name", 1):
        patient["id"] = str(patient.pop("_id"))
        patients.append(patient)
    return patients


@app.delete("/api/patient/{patient_id}", response_model=PatientDeleteResponse, tags=["patients"])
async def delete_patient(patient_id: str, db=Depends(get_db)):
    """
    Soft-delete a patient by ID.
    Sets is_deleted=True and records the deletion timestamp.
    """
    try:
        obj_id = ObjectId(patient_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid patient ID format")
    
    patient = await db.patients.find_one({"_id": obj_id})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    if patient.get("is_deleted", False):
        raise HTTPException(status_code=400, detail="Patient already deleted")
    
    # Soft delete the patient
    now = datetime.utcnow()
    await db.patients.update_one(
        {"_id": obj_id},
        {"$set": {"is_deleted": True, "deleted_at": now}}
    )
    
    return {
        "id": patient_id,
        "name": patient["name"],
        "message": "Patient has been archived successfully. The record is retained for data retention purposes.",
        "deleted_at": now
    }


# ================== TEMPERATURE ROUTES ==================

@app.post("/api/temperature/mongodb", response_model=TemperatureResponse, tags=["temperature"])
async def upload_temperature_mongodb(temp: TemperatureCreate, db=Depends(get_db)):
    """
    Upload temperature reading directly to MongoDB (fallback endpoint for ESP32)
    """
    # Get timestamp
    timestamp = temp.timestamp if temp.timestamp else datetime.utcnow()
    
    # Find patient by name FIRST
    patient = None
    if temp.patient_name:
        patient = await db.patients.find_one({"name": temp.patient_name, "is_deleted": False})
    
    # Fallback to device_id if not found by name
    if not patient and temp.device_id:
        patient = await db.patients.find_one({"device_id": temp.device_id, "is_deleted": False})
    
    patient_id = patient["_id"] if patient else None
    patient_name = temp.patient_name or (patient["name"] if patient else None)
    patient_age = temp.patient_age or (patient["age"] if patient else None)
    patient_gender = temp.patient_gender or (patient["gender"] if patient else None)
    
    # Create temperature log
    db_temp = {
        "device_id": temp.device_id,
        "patient_id": patient_id,
        "patient_name": patient_name,
        "patient_age": patient_age,
        "patient_gender": patient_gender,
        "temperature": temp.temperature,
        "unit": temp.unit,
        "timestamp": timestamp,
        "created_at": datetime.utcnow(),
        "source": "esp32_mongodb",
        "upload_method": "mongodb_fallback"
    }
    
    result = await db.temperature_logs.insert_one(db_temp)
    db_temp["_id"] = result.inserted_id
    db_temp["id"] = str(db_temp.pop("_id"))
    if patient_id:
        db_temp["patient_id"] = str(patient_id)
    
    # Update device last_seen
    await db.devices.update_one(
        {"device_id": temp.device_id},
        {"$set": {"last_seen": datetime.utcnow()}}
    )
    
    # Update patient temperature history (rolling two-reading)
    if patient:
        new_temp = patient.get("new_temperature")
        await db.patients.update_one(
            {"_id": patient["_id"]},
            {"$set": {
                "temperature": new_temp,
                "new_temperature": temp.temperature,
                "last_temp_timestamp": datetime.utcnow()
            }}
        )
    
    # Broadcast temperature update to all connected WebSocket clients
    broadcast_message = {
        "type": "temperature_update",
        "device_id": temp.device_id,
        "patient_name": patient_name,
        "temperature": temp.temperature,
        "unit": temp.unit,
        "timestamp": timestamp.isoformat() if timestamp else None,
        "source": "esp32_mongodb",
        "patient": {
            "name": patient_name,
            "age": patient_age,
            "gender": patient_gender
        } if patient else None
    }
    await manager.broadcast_to_all(broadcast_message)
    
    return db_temp


@app.post("/api/temperature", response_model=TemperatureResponse, tags=["temperature"])
async def create_temperature(temp: TemperatureCreate, db=Depends(get_db)):
    """Upload temperature reading"""
    # Get timestamp
    timestamp = temp.timestamp if temp.timestamp else datetime.utcnow()
    
    # Find patient by name FIRST
    patient = None
    if temp.patient_name:
        patient = await db.patients.find_one({"name": temp.patient_name, "is_deleted": False})
    
    # Fallback to device_id if not found by name
    if not patient and temp.device_id:
        patient = await db.patients.find_one({"device_id": temp.device_id, "is_deleted": False})
    
    patient_id = patient["_id"] if patient else None
    patient_name = temp.patient_name or (patient["name"] if patient else None)
    patient_age = temp.patient_age or (patient["age"] if patient else None)
    patient_gender = temp.patient_gender or (patient["gender"] if patient else None)
    patient_device_id = patient["device_id"] if patient else temp.device_id
    
    # Create temperature log
    db_temp = {
        "device_id": temp.device_id,
        "patient_id": patient_id,
        "patient_name": patient_name,
        "patient_age": patient_age,
        "patient_gender": patient_gender,
        "temperature": temp.temperature,
        "unit": temp.unit,
        "timestamp": timestamp,
        "created_at": datetime.utcnow()
    }
    
    result = await db.temperature_logs.insert_one(db_temp)
    db_temp["_id"] = result.inserted_id
    db_temp["id"] = str(db_temp.pop("_id"))
    if patient_id:
        db_temp["patient_id"] = str(patient_id)
    
    # Update device last_seen
    await db.devices.update_one(
        {"device_id": temp.device_id},
        {"$set": {"last_seen": datetime.utcnow()}}
    )
    
    # Update patient temperature history (rolling two-reading)
    if patient:
        # Shift temperatures: new_temperature -> temperature, current -> new_temperature
        new_temp = patient.get("new_temperature")  # Previous new_temperature becomes baseline
        await db.patients.update_one(
            {"_id": patient["_id"]},
            {"$set": {
                "temperature": new_temp,  # Move previous reading to temperature
                "new_temperature": temp.temperature,  # Store new reading
                "last_temp_timestamp": datetime.utcnow()
            }}
        )
    
    # Broadcast temperature update to all connected WebSocket clients on DEFAULT channel
    broadcast_message = {
        "type": "temperature_update",
        "device_id": patient_device_id,
        "patient_name": patient_name,
        "temperature": temp.temperature,
        "unit": temp.unit,
        "timestamp": timestamp.isoformat() if timestamp else None,
        "patient": {
            "name": patient_name,
            "age": patient_age,
            "gender": patient_gender,
            "device_id": patient_device_id
        } if patient else None
    }
    await manager.broadcast(broadcast_message, "default")
    
    return db_temp


@app.get("/api/temperature/latest", response_model=TemperatureResponse, tags=["temperature"])
async def get_latest_temperature(device_id: str = None, patient_name: str = None, db=Depends(get_db)):
    """Get latest temperature reading"""
    query = {}
    
    if device_id:
        query["device_id"] = device_id
    
    if patient_name:
        query["patient_name"] = patient_name
    
    temp = await db.temperature_logs.find_one(query, sort=[("timestamp", -1)])
    
    # Return default response if no temperature data found
    if not temp:
        return {
            "id": "0",
            "device_id": device_id or "",
            "patient_id": None,
            "patient_name": patient_name or "",
            "patient_age": None,
            "patient_gender": None,
            "temperature": None,
            "unit": "C",
            "timestamp": None,
            "created_at": None
        }
    
    temp["id"] = str(temp.pop("_id"))
    if temp.get("patient_id"):
        temp["patient_id"] = str(temp["patient_id"])
    return temp


@app.get("/api/temperature/comparison", response_model=TemperatureComparisonResponse, tags=["temperature"])
async def get_temperature_comparison(device_id: str = None, patient_name: str = None, db=Depends(get_db)):
    """Get temperature comparison between previous and latest reading"""
    patient = None
    
    if device_id:
        patient = await db.patients.find_one({"device_id": device_id, "is_deleted": False})
        if not patient:
            # Try case-insensitive
            patient = await db.patients.find_one({"device_id": {"$regex": device_id, "$options": "i"}, "is_deleted": False})
    
    if not patient and patient_name:
        patient = await db.patients.find_one({"name": patient_name, "is_deleted": False})
        if not patient:
            patient = await db.patients.find_one({"name": {"$regex": patient_name, "$options": "i"}, "is_deleted": False})
    
    # If still not found, try to find by temperature log
    if not patient and device_id:
        temp_log = await db.temperature_logs.find_one(
            {"device_id": device_id},
            sort=[("timestamp", -1)]
        )
        if temp_log and temp_log.get("patient_id"):
            patient = await db.patients.find_one({"_id": temp_log["patient_id"]})
    
    # Return default response if patient still not found
    if not patient:
        return {
            "temperature": None,
            "new_temperature": None,
            "difference": None,
            "trend": "no_data"
        }
    
    # Get temperature values
    temperature = patient.get("temperature")  # Previous reading (baseline)
    new_temperature = patient.get("new_temperature")  # Most recent reading
    
    # Calculate difference
    difference = None
    trend = "N/A"
    
    if temperature is not None and new_temperature is not None:
        difference = round(new_temperature - temperature, 2)
        
        # Determine trend
        if difference > 0.1:
            trend = "increased"
        elif difference < -0.1:
            trend = "decreased"
        else:
            trend = "stable"
    elif temperature is None and new_temperature is not None:
        trend = "first"
    elif temperature is not None and new_temperature is None:
        trend = "waiting"
    
    return {
        "temperature": temperature,
        "new_temperature": new_temperature,
        "difference": difference,
        "trend": trend
    }


@app.get("/api/history", response_model=TemperatureHistoryResponse, tags=["temperature"])
async def get_temperature_history(
    device_id: Optional[str] = None,
    patient_id: Optional[int] = None,
    patient_name: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    db=Depends(get_db)
):
    """Get temperature history"""
    query = {}
    
    if device_id:
        query["device_id"] = device_id
    
    if patient_id:
        query["patient_id"] = patient_id
    
    if patient_name:
        query["patient_name"] = patient_name
    
    # Get total count
    total = await db.temperature_logs.count_documents(query)
    
    # Get paginated results
    items = []
    async for item in db.temperature_logs.find(query).sort("timestamp", -1).skip(offset).limit(limit):
        item["id"] = str(item.pop("_id"))
        if item.get("patient_id"):
            item["patient_id"] = str(item["patient_id"])
        items.append(item)
    
    return {"total": total, "items": items}


# ================== DEVICE ROUTES ==================

@app.post("/api/device/patient-select", tags=["device"])
async def patient_selection_update(
    device_id: str,
    patient_name: str,
    patient_index: int,
    db=Depends(get_db)
):
    """
    Receive patient selection updates from ESP32 device.
    Broadcasts the selected patient to all connected WebSocket clients.
    """
    # Find patient details
    patient = await db.patients.find_one({"name": patient_name, "is_deleted": False})
    
    patient_data = None
    if patient:
        patient_data = {
            "name": patient.get("name"),
            "age": patient.get("age"),
            "gender": patient.get("gender"),
            "device_id": patient.get("device_id")
        }
    
    # Broadcast patient selection to all connected WebSocket clients
    broadcast_message = {
        "type": "patient_selected",
        "device_id": device_id,
        "patient_name": patient_name,
        "patient_index": patient_index,
        "patient": patient_data,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    await manager.broadcast_to_all(broadcast_message)
    
    return {
        "status": "ok",
        "message": "Patient selection broadcasted",
        "patient_name": patient_name,
        "patient_index": patient_index
    }


# ================== DEVICE ROUTES ==================

@app.get("/api/devices", response_model=list[DeviceResponse], tags=["devices"])
async def list_devices(db=Depends(get_db)):
    """List all registered devices"""
    devices = []
    async for device in db.devices.find():
        device["id"] = str(device.pop("_id"))
        devices.append(device)
    return devices


@app.get("/api/device/{device_id}", response_model=DeviceResponse, tags=["devices"])
async def get_device(device_id: str, db=Depends(get_db)):
    """Get device by ID"""
    device = await db.devices.find_one({"device_id": device_id})
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    device["id"] = str(device.pop("_id"))
    return device


# ================== STATS ROUTES ==================

@app.get("/api/stats", tags=["stats"])
async def get_stats(db=Depends(get_db)):
    """Get system statistics"""
    total_patients = await db.patients.count_documents({"is_deleted": False})
    total_devices = await db.devices.count_documents({})
    total_readings = await db.temperature_logs.count_documents({})
    
    # Get latest reading
    latest = await db.temperature_logs.find_one(sort=[("timestamp", -1)])
    
    # Get fever alerts (temperature >= 38)
    fever_count = await db.temperature_logs.count_documents({"temperature": {"$gte": 38.0}})
    
    return {
        "total_patients": total_patients,
        "total_devices": total_devices,
        "total_readings": total_readings,
        "fever_alerts": fever_count,
        "latest_reading": {
            "temperature": latest["temperature"] if latest else None,
            "timestamp": latest["timestamp"] if latest else None,
            "device_id": latest["device_id"] if latest else None
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.HOST, port=settings.PORT)
