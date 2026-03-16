"""
Database connection and session management - MongoDB version with Demo Mode
"""

from typing import AsyncGenerator
import sys
import os

# Add the parent directory to the path to allow imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import from mongodb module - get the actual connected database and connection status
import mongodb
from mongodb import connect_to_mongodb, close_mongodb_connection

# Flag to track if database is connected
db_connected = False


async def get_db() -> AsyncGenerator:
    """Get database session (MongoDB doesn't need sessions like SQL)
    
    Yields:
        Database instance
    """
    # Use real MongoDB if connected, otherwise use mock database
    if mongodb.db is not None and mongodb.db_connected:
        yield mongodb.db
    else:
        yield mongodb.mock_db  # Fall back to mock_db for demo mode


async def init_db():
    """Initialize database - MongoDB creates collections automatically"""
    global db_connected
    try:
        # Try to connect to MongoDB
        await connect_to_mongodb()
        db_connected = True
        print("Connected to MongoDB Atlas")
    except Exception as e:
        print(f"Warning: Could not connect to MongoDB: {e}")
        print("Running in demo mode without database")
        db_connected = False


async def close_db():
    """Close database connection"""
    global db_connected
    if db_connected:
        await close_mongodb_connection()
        db_connected = False


def is_db_connected():
    """Check if database is connected"""
    return db_connected


# Mock functions for backward compatibility
def get_db_sync():
    """Synchronous get_db for backward compatibility"""
    return mock_db


class Base:
    """Mock base class for backward compatibility"""
    pass


class SessionLocal:
    """Mock session factory for backward compatibility"""
    pass
