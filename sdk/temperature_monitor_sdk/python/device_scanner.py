"""
Device Scanner - Scan for BLE temperature devices
"""

import asyncio
import logging
from typing import List, Optional

from .ble_client import BLEClient
from ..config import SDKConfig

logger = logging.getLogger(__name__)


class DeviceScanner:
    """Scanner for finding BLE temperature monitoring devices"""

    def __init__(self, config: Optional[SDKConfig] = None):
        self.config = config or SDKConfig()
        self.ble_client = BLEClient(self.config)

    async def scan_devices(self, timeout: Optional[int] = None) -> List[dict]:
        """Scan for available temperature devices

        Args:
            timeout: Scan timeout in seconds

        Returns:
            List of device information dictionaries
        """
        timeout = timeout or self.config.scan_timeout
        logger.info(f"Scanning for devices for {timeout} seconds...")

        devices = await self.ble_client.scan(timeout=timeout)

        device_list = []
        for device in devices:
            device_info = {
                "name": device.name,
                "address": device.address,
                "rssi": device.rssi,
                "is_connectable": device.metadata.get("is_connectable", True)
            }
            device_list.append(device_info)
            logger.info(f"Found: {device.name} ({device.address}) RSSI: {device.rssi}")

        return device_list

    async def find_device_by_name(self, name: str, timeout: int = 10) -> Optional[str]:
        """Find a specific device by name

        Args:
            name: Device name to search for
            timeout: Scan timeout in seconds

        Returns:
            Device address or None if not found
        """
        devices = await self.scan_devices(timeout)

        for device in devices:
            if name in device["name"]:
                logger.info(f"Found matching device: {device['name']} at {device['address']}")
                return device["address"]

        logger.warning(f"Device with name '{name}' not found")
        return None

    async def find_device_by_prefix(self, prefix: Optional[str] = None, timeout: int = 10) -> Optional[dict]:
        """Find a device by name prefix

        Args:
            prefix: Device name prefix to search for
            timeout: Scan timeout in seconds

        Returns:
            Device info dict or None
        """
        prefix = prefix or self.config.device_name_prefix
        devices = await self.scan_devices(timeout)

        for device in devices:
            if prefix in device["name"]:
                logger.info(f"Found matching device: {device['name']}")
                return device

        logger.warning(f"Device with prefix '{prefix}' not found")
        return None

    async def find_any_temperature_device(self, timeout: int = 10) -> Optional[dict]:
        """Find any temperature monitoring device

        Args:
            timeout: Scan timeout in seconds

        Returns:
            Device info dict or None
        """
        return await self.find_device_by_prefix(self.config.device_name_prefix, timeout)


def scan_devices() -> List[dict]:
    """Synchronous wrapper for scanning devices

    Returns:
        List of device information
    """
    scanner = DeviceScanner()
    return asyncio.run(scanner.scan_devices())


def find_temperature_device() -> Optional[dict]:
    """Synchronous wrapper for finding temperature device

    Returns:
        Device info dict or None
    """
    scanner = DeviceScanner()
    return asyncio.run(scanner.find_any_temperature_device())
