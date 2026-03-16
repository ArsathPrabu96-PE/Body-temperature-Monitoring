"""
Temperature Reader - Read and parse temperature data from BLE device
"""

import asyncio
import json
import logging
from typing import Optional, Dict
from datetime import datetime

from .ble_client import BLEClient

logger = logging.getLogger(__name__)


class TemperatureReader:
    """Reader for temperature data from BLE device"""
    
    def __init__(self, ble_client: BLEClient):
        self.ble_client = ble_client
        self.last_data: Optional[Dict] = None
    
    async def read_temperature(self) -> Optional[Dict]:
        """Read temperature data from BLE device
        
        Returns:
            Temperature data dictionary or None
        """
        if not self.ble_client.is_device_connected():
            logger.error("Device not connected")
            return None
        
        try:
            # Read raw data from characteristic
            raw_data = await self.ble_client.read_characteristic()
            
            if raw_data is None:
                logger.warning("No data received from device")
                return None
            
            # Parse JSON data
            data_str = raw_data.decode('utf-8')
            data = json.loads(data_str)
            
            # Validate data
            if self._validate_data(data):
                self.last_data = data
                logger.info(f"Temperature: {data.get('temperature')}°C, Name: {data.get('name')}")
                return data
            else:
                logger.warning("Invalid data format received")
                return None
                
        except json.JSONDecodeError as e:
            logger.error(f"JSON decode error: {e}")
            return None
        except Exception as e:
            logger.error(f"Error reading temperature: {e}")
            return None
    
    def _validate_data(self, data: Dict) -> bool:
        """Validate temperature data
        
        Args:
            data: Data dictionary to validate
            
        Returns:
            True if valid
        """
        required_fields = ['device_id', 'temperature', 'timestamp']
        
        for field in required_fields:
            if field not in data:
                logger.warning(f"Missing required field: {field}")
                return False
        
        # Check temperature range (realistic human body temperature range)
        temp = data.get('temperature', 0)
        if not (30.0 <= temp <= 42.0):
            logger.warning(f"Temperature out of realistic range: {temp}")
            return False
        
        return True
    
    async def read_temperature_loop(self, interval: int = 5, callback=None) -> None:
        """Continuously read temperature data
        
        Args:
            interval: Reading interval in seconds
            callback: Callback function for each reading
        """
        logger.info(f"Starting temperature reading loop (interval: {interval}s)")
        
        while self.ble_client.is_device_connected():
            data = await self.read_temperature()
            
            if data and callback:
                try:
                    callback(data)
                except Exception as e:
                    logger.error(f"Error in callback: {e}")
            
            await asyncio.sleep(interval)
    
    def get_last_data(self) -> Optional[Dict]:
        """Get last received temperature data
        
        Returns:
            Last temperature data or None
        """
        return self.last_data
    
    def parse_temperature_status(self, temperature: float) -> str:
        """Parse temperature status
        
        Args:
            temperature: Temperature in Celsius
            
        Returns:
            Status string: 'normal', 'elevated', or 'fever'
        """
        if temperature >= 38.0:
            return "fever"
        elif temperature >= 37.5:
            return "elevated"
        else:
            return "normal"


async def read_temperature_once(ble_client: BLEClient) -> Optional[Dict]:
    """Convenience function to read temperature once
    
    Args:
        ble_client: BLE client instance
        
    Returns:
        Temperature data or None
    """
    reader = TemperatureReader(ble_client)
    return await reader.read_temperature()
