"""
MongoDB connection and database management
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import ConnectionFailure
import sys
import os
import ssl
from datetime import datetime
from typing import Dict, List

# Add the parent directory to the path to allow imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import settings

# MongoDB client
client: AsyncIOMotorClient = None
db: AsyncIOMotorDatabase = None
db_connected = False

# Demo mode data
DEMO_PATIENTS = [
    {"_id": "demo1", "id": "demo1", "name": "John Doe", "age": 35, "gender": "Male", "device_id": "ESP32_TEMP8475", "temperature": 36.5, "new_temperature": 36.8, "is_deleted": False, "created_at": datetime.utcnow(), "updated_at": datetime.utcnow()},
    {"_id": "demo2", "id": "demo2", "name": "Jane Smith", "age": 28, "gender": "Female", "device_id": "ESP32_TEMP0001", "temperature": 37.0, "new_temperature": 37.2, "is_deleted": False, "created_at": datetime.utcnow(), "updated_at": datetime.utcnow()},
    {"_id": "demo3", "id": "demo3", "name": "Bob Wilson", "age": 45, "gender": "Male", "device_id": "ESP32_TEMP0002", "temperature": 36.6, "new_temperature": 36.7, "is_deleted": False, "created_at": datetime.utcnow(), "updated_at": datetime.utcnow()},
]

DEMO_TEMPERATURE_LOGS = [
    {"_id": "log1", "device_id": "ESP32_TEMP8475", "patient_name": "John Doe", "temperature": 36.8, "unit": "C", "timestamp": datetime.utcnow()},
    {"_id": "log2", "device_id": "ESP32_TEMP0001", "patient_name": "Jane Smith", "temperature": 37.2, "unit": "C", "timestamp": datetime.utcnow()},
]

DEMO_DEVICES = [
    {"_id": "dev1", "device_id": "ESP32_TEMP8475", "name": "John Doe's Device", "status": "active", "last_seen": datetime.utcnow()},
]


class MockCursor:
    """Mock MongoDB cursor for demo mode - supports async iteration"""
    def __init__(self, data: List[Dict], is_single=False):
        self._data = list(data)  # Make a copy to avoid modifying original
        self._original_data = list(data)  # Keep original for reset
        self._is_single = is_single
        self._skip = 0
        self._limit = 100
        self._sort_field = None
        self._sort_order = 1
        self._index = 0
    
    def skip(self, n):
        self._skip = n
        self._index = n
        return self
    
    def limit(self, n):
        self._limit = n
        return self
    
    def sort(self, field, order):
        self._sort_field = field
        self._sort_order = order
        # Sort the data
        if self._sort_field and self._data:
            self._data = sorted(self._data, key=lambda x: x.get(self._sort_field, ""), reverse=(order == -1))
        return self
    
    def __aiter__(self):
        self._index = self._skip  # Reset index on new iteration
        return self
    
    async def __anext__(self):
        # Apply skip and limit
        if self._index >= len(self._data) or self._index >= self._skip + self._limit:
            raise StopAsyncIteration
        item = self._data[self._index]
        self._index += 1
        return item
    
    async def to_list(self, length=None):
        if length:
            return self._data[self._skip:self._skip + length]
        return self._data[self._skip:self._skip + self._limit]
    
    async def count(self):
        return len(self._data)


class MockCollection:
    """Mock MongoDB collection for demo mode"""
    def __init__(self, data: List[Dict], name: str = ""):
        self._data = data
        self._name = name
    
    def find(self, *args, **kwargs):
        return MockCursor(self._data)
    
    async def find_one(self, *args, **kwargs):
        # Handle queries like {"device_id": "xxx", "is_deleted": False}
        query = args[0] if args else kwargs.get('filter', {})
        
        if not query:
            return self._data[0] if self._data else None
        
        for item in self._data:
            match = True
            for key, value in query.items():
                if key == "is_deleted":
                    if item.get(key, False) != value:
                        match = False
                        break
                elif key == "$regex":
                    continue  # Skip regex for demo
                elif item.get(key) != value:
                    match = False
                    break
            if match:
                return item
        return None
    
    async def count_documents(self, query, *args, **kwargs):
        count = 0
        for item in self._data:
            match = True
            for key, value in query.items():
                if item.get(key) != value:
                    match = False
                    break
            if match:
                count += 1
        return count
    
    async def insert_one(self, document):
        new_id = f"new_{len(self._data) + 1}"
        document["_id"] = new_id
        self._data.append(document)
        class InsertResult:
            inserted_id = new_id
        return InsertResult()
    
    async def update_one(self, query, update, *args, **kwargs):
        for i, item in enumerate(self._data):
            match = True
            for key, value in query.items():
                if item.get(key) != value:
                    match = False
                    break
            if match:
                # Handle $set updates
                if "$set" in update:
                    self._data[i].update(update["$set"])
                class _UpdateResult:
                    modified_count = 1
                    matched_count = 1
                return _UpdateResult()
        class _UpdateResult:
            modified_count = 0
            matched_count = 0
        return _UpdateResult()
    
    async def create_index(self, *args, **kwargs):
        pass
    
    def __getitem__(self, key):
        return self._data[key] if key < len(self._data) else None


class MockDatabase:
    """Mock MongoDB database for demo mode"""
    def __init__(self):
        self.patients = MockCollection(DEMO_PATIENTS.copy(), "patients")
        self.temperature_logs = MockCollection(DEMO_TEMPERATURE_LOGS.copy(), "temperature_logs")
        self.devices = MockCollection(DEMO_DEVICES.copy(), "devices")
    
    def __getitem__(self, name):
        if name == "patients":
            return self.patients
        elif name == "temperature_logs":
            return self.temperature_logs
        elif name == "devices":
            return self.devices
        return MockCollection([], name)


# Create mock database instance
mock_db = MockDatabase()


async def connect_to_mongodb() -> bool:
    """Connect to MongoDB Atlas"""
    global client, db, db_connected
    
    try:
        # Try direct connection - Motor async driver
        client = AsyncIOMotorClient(
            settings.DATABASE_URL,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=5000,
            socketTimeoutMS=5000
        )
        db = client[settings.DATABASE_NAME]
        
        # Verify connection
        await client.admin.command('ping')
        print(f"Connected to MongoDB Atlas: {settings.DATABASE_NAME}")
        db_connected = True
        
        # Create indexes
        await create_indexes()
        
        # Seed demo data
        await seed_demo_data()
        
        return True
        
    except Exception as e:
        print(f"Failed to connect to MongoDB Atlas: {e}")
        db_connected = False
        return False


async def close_mongodb_connection():
    """Close MongoDB connection"""
    global client
    
    if client:
        client.close()
        print("MongoDB connection closed")


async def create_indexes():
    """Create database indexes for better query performance"""
    try:
        # Patients collection indexes
        await db.patients.create_index("device_id", unique=True)
        await db.patients.create_index("is_deleted")
        await db.patients.create_index("created_at")
        
        # Temperature logs collection indexes
        await db.temperature_logs.create_index("device_id")
        await db.temperature_logs.create_index("patient_id")
        await db.temperature_logs.create_index("timestamp")
        await db.temperature_logs.create_index("patient_name")
        
        # Devices collection indexes
        await db.devices.create_index("device_id", unique=True)
        await db.devices.create_index("last_seen")
        
        print("MongoDB indexes created")
        
    except Exception as e:
        print(f"Warning: Could not create indexes: {e}")


async def seed_demo_data():
    """Seed demo data to MongoDB if database is empty"""
    try:
        # Check if data already exists
        patient_count = await db.patients.count_documents({})
        if patient_count > 0:
            print(f"Database already has {patient_count} patients, skipping seed")
            return
        
        print("Seeding demo data to MongoDB...")
        
        # Insert demo patients
        for patient in DEMO_PATIENTS:
            await db.patients.insert_one(patient.copy())
        
        # Insert demo temperature logs
        for log in DEMO_TEMPERATURE_LOGS:
            await db.temperature_logs.insert_one(log.copy())
        
        # Insert demo devices
        for device in DEMO_DEVICES:
            await db.devices.insert_one(device.copy())
        
        print("Demo data seeded successfully")
        
    except Exception as e:
        print(f"Warning: Could not seed demo data: {e}")


def get_database():
    """Get the database instance
    
    Returns:
        Database instance (mock or real)
    """
    if db is None or not db_connected:
        # Return mock database for demo mode
        return mock_db
    return db


# Collection getters
def get_patients_collection():
    """Get patients collection"""
    if db is None or not db_connected:
        return mock_db.patients
    return db.patients


def get_temperature_logs_collection():
    """Get temperature logs collection"""
    if db is None or not db_connected:
        return mock_db.temperature_logs
    return db.temperature_logs


def get_devices_collection():
    """Get devices collection"""
    if db is None or not db_connected:
        return mock_db.devices
    return db.devices
