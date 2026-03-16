"""
Temperature Device - Main SDK class for ESP32 temperature monitoring
"""

import asyncio
import logging
from typing import Optional, Dict, Callable

from .ble_client import BLEClient
from .device_scanner import DeviceScanner
from .temperature_reader import TemperatureReader
from .json_formatter import JSONFormatter
from .cloud_uploader import CloudUploader
from .config import RECONNECT_DELAY, MAX_RECONNECT_ATTEMPTS

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TemperatureDevice:
    """Main class for temperature monitoring device"""
    
    def __init__(self):
        self.ble_client = BLEClient()
        self.scanner = DeviceScanner()
        self.reader: Optional[TemperatureReader] = None
        self.formatter = JSONFormatter()
        self.cloud = CloudUploader()
        
        self.device_address: Optional[str] = None
        self.is_monitoring = False
        
        # Callbacks
        self.on_connect: Optional[Callable] = None
        self.on_disconnect: Optional[Callable] = None
        self.on_temperature: Optional[Callable] = None
    
    async def scan(self) -> list:
        """Scan for available devices
        
        Returns:
            List of discovered devices
        """
        return await self.scanner.scan_devices()
    
    async def find_device(self) -> Optional[Dict]:
        """Find a temperature monitoring device
        
        Returns:
            Device info or None
        """
        return await self.scanner.find_any_temperature_device()
    
    async def connect(self, device_address: str = None) -> bool:
        """Connect to device
        
        Args:
            device_address: Device MAC address. If None, will scan and connect to first device.
            
        Returns:
            True if connected
        """
        if device_address is None:
            logger.info("No device address provided, scanning for device...")
            device = await self.find_device()
            if device:
                device_address = device["address"]
            else:
                logger.error("No device found")
                return False
        
        # Connect to device
        success = await self.ble_client.connect(device_address)
        
        if success:
            self.device_address = device_address
            self.reader = TemperatureReader(self.ble_client)
            
            # Set up disconnect callback
            self.ble_client.on_disconnect = self._handle_disconnect
            
            logger.info(f"Connected to {device_address}")
            
            if self.on_connect:
                self.on_connect(device_address)
            
            return True
        
        return False
    
    async def disconnect(self) -> None:
        """Disconnect from device"""
        self.is_monitoring = False
        
        if self.reader:
            await self.ble_client.stop_notifications()
        
        await self.ble_client.disconnect()
        
        if self.on_disconnect:
            self.on_disconnect()
    
    async def read_temperature(self) -> Optional[Dict]:
        """Read current temperature
        
        Returns:
            Temperature data or None
        """
        if not self.reader:
            logger.error("Not connected to device")
            return None
        
        return await self.reader.read_temperature()
    
    async def send_to_cloud(self, data: Dict) -> bool:
        """Send temperature data to cloud
        
        Args:
            data: Temperature data
            
        Returns:
            True if successful
        """
        formatted_data = self.formatter.format_for_api(data)
        return self.cloud.upload_temperature(formatted_data)
    
    async def start_monitoring(self, interval: int = 5) -> None:
        """Start continuous temperature monitoring
        
        Args:
            interval: Reading interval in seconds
        """
        if not self.ble_client.is_device_connected():
            logger.error("Not connected to device")
            return
        
        self.is_monitoring = True
        logger.info(f"Starting monitoring (interval: {interval}s)")
        
        async def callback(data: Dict):
            # Call user callback if set
            if self.on_temperature:
                self.on_temperature(data)
            
            # Auto-upload to cloud
            await self.send_to_cloud(data)
        
        await self.reader.read_temperature_loop(interval=interval, callback=callback)
    
    def stop_monitoring(self) -> None:
        """Stop monitoring"""
        self.is_monitoring = False
        logger.info("Monitoring stopped")
    
    async def reconnect(self) -> bool:
        """Attempt to reconnect to device
        
        Returns:
            True if reconnected
        """
        if not self.device_address:
            logger.error("No device address stored")
            return False
        
        logger.info("Attempting to reconnect...")
        
        for attempt in range(MAX_RECONNECT_ATTEMPTS):
            logger.info(f"Reconnection attempt {attempt + 1}/{MAX_RECONNECT_ATTEMPTS}")
            
            success = await self.connect(self.device_address)
            if success:
                return True
            
            await asyncio.sleep(RECONNECT_DELAY)
        
        logger.error("Failed to reconnect")
        return False
    
    def _handle_disconnect(self) -> None:
        """Handle disconnection"""
        logger.warning("Device disconnected")
        
        if self.on_disconnect:
            self.on_disconnect()
        
        # Attempt auto-reconnect if monitoring
        if self.is_monitoring:
            try:
                asyncio.create_task(self.reconnect())
            except Exception as e:
                logger.error(f"Failed to create reconnect task: {e}")
    
    def is_connected(self) -> bool:
        """Check if connected
        
        Returns:
            True if connected
        """
        return self.ble_client.is_device_connected()
    
    def check_cloud_connection(self) -> bool:
        """Check cloud backend connection
        
        Returns:
            True if connected
        """
        return self.cloud.check_connection()


# Synchronous wrapper functions

def scan_devices() -> list:
    """Scan for devices synchronously"""
    scanner = DeviceScanner()
    return asyncio.run(scanner.scan_devices())


def find_device() -> Optional[Dict]:
    """Find temperature device synchronously"""
    scanner = DeviceScanner()
    return asyncio.run(scanner.find_any_temperature_device())


async def main():
    """Example usage"""
    device = TemperatureDevice()
    
    # Set up callbacks
    def on_temp(data):
        print(f"Temperature: {data['temperature']}°C")
    
    device.on_temperature = on_temp
    
    # Scan and connect
    print("Scanning for devices...")
    devices = await device.scan()
    
    if devices:
        print(f"Found {len(devices)} device(s)")
        for d in devices:
            print(f"  - {d['name']}: {d['address']}")
        
        # Connect to first device
        if await device.connect():
            print("Connected!")
            
            # Read temperature
            data = await device.read_temperature()
            if data:
                print(f"Temperature: {data['temperature']}°C")
                print(f"Patient: {data.get('name', 'Unknown')}")
                
                # Send to cloud
                await device.send_to_cloud(data)
            
            # Disconnect
            await device.disconnect()
    else:
        print("No devices found")


if __name__ == "__main__":
    asyncio.run(main())
