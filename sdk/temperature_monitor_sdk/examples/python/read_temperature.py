"""
Example: Read Temperature
Demonstrates how to read temperature from ESP32 device
"""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent.parent / "sdk" / "temperature_monitor_sdk"))

from temperature_monitor_sdk import TemperatureDevice


async def main():
    """Main function to read temperature"""
    print("=" * 50)
    print(" Temperature Monitor SDK - Read Temperature")
    print("=" * 50)

    # Create device instance
    device = TemperatureDevice()

    # Set up callback for temperature data
    def on_temperature(data):
        print(f"\nTemperature received:")
        print(f"  Patient: {data.get('name', 'Unknown')}")
        print(f"  Temperature: {data.get('temperature', 0):.1f}°C")
        print(f"  Device ID: {data.get('device_id', 'N/A')}")
        print(f"  Timestamp: {data.get('timestamp', 'N/A')}")

    device.on_temperature = on_temperature

    # Scan for devices
    print("\nScanning for BLE devices...")
    devices = await device.scan()

    if not devices:
        print("No devices found!")
        return

    print(f"Found {len(devices)} device(s):")
    for i, d in enumerate(devices):
        print(f"  {i + 1}. {d['name']} ({d['address']})")

    # Connect to first device
    print("\nConnecting to first device...")
    if await device.connect(devices[0]['address']):
        print("Connected!")

        # Read temperature
        print("\nReading temperature...")
        data = await device.read_temperature()

        if data:
            print(f"\nTemperature: {data.get('temperature', 0):.1f}°C")
            print(f"Patient: {data.get('name', 'Unknown')}")
            print(f"Age: {data.get('age', 'N/A')}")
            print(f"Gender: {data.get('gender', 'N/A')}")
        else:
            print("Failed to read temperature")

        # Disconnect
        print("\nDisconnecting...")
        await device.disconnect()
    else:
        print("Failed to connect!")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nInterrupted by user")
    except Exception as e:
        print(f"Error: {e}")
