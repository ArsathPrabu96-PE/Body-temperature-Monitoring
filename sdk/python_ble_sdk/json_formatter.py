"""
JSON Formatter - Format temperature data for transmission
"""

import json
import logging
from typing import Dict, Optional
from datetime import datetime

logger = logging.getLogger(__name__)


class JSONFormatter:
    """Formatter for temperature data"""
    
    @staticmethod
    def format_temperature_data(data: Dict) -> str:
        """Format temperature data as JSON string
        
        Args:
            data: Temperature data dictionary
            
        Returns:
            JSON string
        """
        try:
            return json.dumps(data)
        except Exception as e:
            logger.error(f"Error formatting data: {e}")
            return "{}"
    
    @staticmethod
    def parse_temperature_data(json_str: str) -> Optional[Dict]:
        """Parse JSON string to temperature data
        
        Args:
            json_str: JSON string
            
        Returns:
            Parsed dictionary or None
        """
        try:
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            logger.error(f"JSON decode error: {e}")
            return None
    
    @staticmethod
    def add_timestamp(data: Dict) -> Dict:
        """Add timestamp to data
        
        Args:
            data: Data dictionary
            
        Returns:
            Updated dictionary
        """
        data_copy = data.copy()
        data_copy["received_at"] = datetime.now().isoformat()
        return data_copy
    
    @staticmethod
    def add_device_info(data: Dict, device_address: str) -> Dict:
        """Add device address to data
        
        Args:
            data: Data dictionary
            device_address: BLE device address
            
        Returns:
            Updated dictionary
        """
        data_copy = data.copy()
        data_copy["device_address"] = device_address
        return data_copy
    
    @staticmethod
    def format_for_api(data: Dict) -> Dict:
        """Format data for API submission
        
        Args:
            data: Temperature data
            
        Returns:
            Formatted dictionary for API
        """
        return {
            "device_id": data.get("device_id", ""),
            "patient_name": data.get("name", ""),
            "patient_age": data.get("age", 0),
            "patient_gender": data.get("gender", ""),
            "temperature": data.get("temperature", 0.0),
            "unit": data.get("unit", "C"),
            "timestamp": data.get("timestamp", datetime.now().isoformat())
        }
    
    @staticmethod
    def validate_data(data: Dict) -> bool:
        """Validate temperature data
        
        Args:
            data: Data dictionary
            
        Returns:
            True if valid
        """
        required_fields = ["device_id", "temperature", "timestamp"]
        
        for field in required_fields:
            if field not in data:
                logger.warning(f"Missing required field: {field}")
                return False
        
        temp = data.get("temperature", 0)
        if not isinstance(temp, (int, float)) or temp < 30 or temp > 42:
            logger.warning(f"Invalid temperature value: {temp}")
            return False
        
        return True


def format_data(data: Dict) -> str:
    """Convenience function to format data
    
    Args:
        data: Temperature data
        
    Returns:
        JSON string
    """
    formatter = JSONFormatter()
    return formatter.format_temperature_data(data)


def parse_data(json_str: str) -> Optional[Dict]:
    """Convenience function to parse data
    
    Args:
        json_str: JSON string
        
    Returns:
        Parsed dictionary
    """
    formatter = JSONFormatter()
    return formatter.parse_temperature_data(json_str)
