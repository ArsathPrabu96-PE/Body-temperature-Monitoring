"""
BLE Client for connecting to ESP32 Temperature Device
"""

import asyncio
import logging
from typing import Optional, Callable
from bleak import BleakClient, BleakScanner

from .config import (
    SERVICE_UUID,
    CHARACTERISTIC_UUID,
    SCAN_TIMEOUT,
    RECONNECT_DELAY,
    MAX_RECONNECT_ATTEMPTS,
    DEVICE_NAME_PREFIX
)

logger = logging.getLogger(__name__)


class BLEClient:
    """BLE Client for ESP32 Temperature Device"""
    
    def __init__(self):
        self.client: Optional[BleakClient] = None
        self.device = None
        self.is_connected = False
        self.reconnect_attempts = 0
        
        # Callbacks
        self.on_connect: Optional[Callable] = None
        self.on_disconnect: Optional[Callable] = None
        self.on_data_received: Optional[Callable] = None
    
    async def scan(self, timeout: int = SCAN_TIMEOUT) -> list:
        """Scan for BLE devices
        
        Args:
            timeout: Scan timeout in seconds
            
        Returns:
            List of discovered devices
        """
        logger.info("Scanning for BLE devices...")
        
        devices = await BleakScanner.discover(timeout=timeout)
        
        # Filter for temperature monitoring devices
        temp_devices = []
        for device in devices:
            if device.name and DEVICE_NAME_PREFIX in device.name:
                temp_devices.append(device)
                logger.info(f"Found device: {device.name} ({device.address})")
        
        return temp_devices
    
    async def connect(self, device_address: str) -> bool:
        """Connect to BLE device
        
        Args:
            device_address: MAC address of the device
            
        Returns:
            True if connected successfully
        """
        logger.info(f"Connecting to {device_address}...")
        
        try:
            self.client = BleakClient(device_address, timeout=10.0)
            
            # Set up notification handler using context manager
            self.client.set_disconnected_callback(self._on_disconnect)
            
            connected = await asyncio.wait_for(
                self.client.connect(),
                timeout=10.0
            )
            
            if connected:
                self.is_connected = True
                self.reconnect_attempts = 0
                logger.info(f"Connected to {device_address}")
                
                if self.on_connect:
                    self.on_connect(device_address)
                
                return True
            else:
                return False
            
        except asyncio.TimeoutError:
            logger.error(f"Connection timeout to {device_address}")
            self.is_connected = False
            return False
        except Exception as e:
            logger.error(f"Failed to connect: {e}")
            self.is_connected = False
            return False
    
    async def disconnect(self):
        """Disconnect from BLE device"""
        if self.client and self.is_connected:
            try:
                await self.client.disconnect()
                logger.info("Disconnected from device")
            except Exception as e:
                logger.error(f"Error disconnecting: {e}")
            finally:
                self.is_connected = False
                
                if self.on_disconnect:
                    self.on_disconnect()
    
    async def read_characteristic(self) -> Optional[bytes]:
        """Read data from BLE characteristic
        
        Returns:
            Raw data from characteristic
        """
        if not self.is_connected or not self.client:
            logger.error("Not connected to device")
            return None
        
        try:
            # Get the characteristic
            services = self.client.services
            characteristic = services.get_characteristic(CHARACTERISTIC_UUID)
            
            if not characteristic:
                logger.error(f"Characteristic {CHARACTERISTIC_UUID} not found")
                return None
            
            # Read value
            value = await self.client.read_gatt_char(characteristic)
            logger.debug(f"Read {len(value)} bytes from characteristic")
            
            if self.on_data_received:
                self.on_data_received(value)
            
            return value
            
        except Exception as e:
            logger.error(f"Error reading characteristic: {e}")
            return None
    
    async def write_characteristic(self, data: bytes) -> bool:
        """Write data to BLE characteristic
        
        Args:
            data: Data to write
            
        Returns:
            True if successful
        """
        if not self.is_connected or not self.client:
            logger.error("Not connected to device")
            return False
        
        try:
            services = self.client.services
            characteristic = services.get_characteristic(CHARACTERISTIC_UUID)
            
            if not characteristic:
                logger.error(f"Characteristic {CHARACTERISTIC_UUID} not found")
                return False
            
            await self.client.write_gatt_char(characteristic, data)
            logger.debug(f"Wrote {len(data)} bytes to characteristic")
            
            return True
            
        except Exception as e:
            logger.error(f"Error writing characteristic: {e}")
            return False
    
    async def start_notifications(self, callback: Callable):
        """Start receiving notifications from characteristic
        
        Args:
            callback: Function to call when data is received
        """
        if not self.is_connected or not self.client:
            logger.error("Not connected to device")
            return
        
        try:
            services = self.client.services
            characteristic = services.get_characteristic(CHARACTERISTIC_UUID)
            
            if not characteristic:
                logger.error(f"Characteristic {CHARACTERISTIC_UUID} not found")
                return
            
            await self.client.start_notify(characteristic, callback)
            logger.info("Started notifications")
            
        except Exception as e:
            logger.error(f"Error starting notifications: {e}")
    
    async def stop_notifications(self):
        """Stop receiving notifications"""
        if not self.client:
            return
        
        try:
            services = self.client.services
            characteristic = services.get_characteristic(CHARACTERISTIC_UUID)
            
            if characteristic:
                await self.client.stop_notify(characteristic)
                logger.info("Stopped notifications")
                
        except Exception as e:
            logger.error(f"Error stopping notifications: {e}")
    
    async def reconnect(self, device_address: str) -> bool:
        """Attempt to reconnect to device
        
        Args:
            device_address: MAC address of the device
            
        Returns:
            True if reconnected successfully
        """
        while self.reconnect_attempts < MAX_RECONNECT_ATTEMPTS:
            self.reconnect_attempts += 1
            logger.info(f"Reconnection attempt {self.reconnect_attempts}/{MAX_RECONNECT_ATTEMPTS}")
            
            success = await self.connect(device_address)
            if success:
                return True
            
            await asyncio.sleep(RECONNECT_DELAY)
        
        logger.error("Max reconnection attempts reached")
        return False
    
    def _on_disconnect(self, client: BleakClient):
        """Handle disconnection"""
        self.is_connected = False
        logger.warning("Device disconnected")
        
        if self.on_disconnect:
            self.on_disconnect()
    
    def is_device_connected(self) -> bool:
        """Check if device is connected
        
        Returns:
            True if connected
        """
        return self.is_connected
    
    @property
    def device_address(self) -> Optional[str]:
        """Get connected device address
        
        Returns:
            MAC address or None
        """
        if self.client:
            return self.client.address
        return None
