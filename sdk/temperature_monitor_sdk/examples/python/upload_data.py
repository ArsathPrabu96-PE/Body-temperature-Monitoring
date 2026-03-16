"""
Example: Upload Data
Demonstrates how to upload temperature data to the cloud backend
"""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent.parent / "sdk" / "temperature_monitor_sdk"))

from temperature_monitor_sdk import TemperatureDevice, CloudUploader, SDKConfig


async def main():
    """Main function to upload temperature data"""
    print("=" * 50)
    print(" Temperature Monitor SDK - Upload Data")
    print("=" * 50)

    # Create configuration
    config = SDKConfig()
    config.api_base_url = "http://localhost:8000/api"

    # Test cloud connection first
    print("\nTesting cloud connection...")
    uploader = CloudUploader(config)

    if uploader.check_connection():
        print("Cloud connection successful!")
    else:
        print("Warning: Could not connect to cloud backend")
        print("Make sure the backend server is running on http://localhost:8000")

    # Create device instance
    device = TemperatureDevice(config)

    # Scan for devices
    print("\nScanning for BLE devices...")
    devices = await device.scan()

    if not devices:
        print("No devices found!")
        # Still try to upload sample data
        print("\nUploading sample data anyway...")
        sample_data = {
            "device_id": "TEST_DEVICE_001",
            "patient_name": "Test Patient",
            "patient_age": 30,
            "patient_gender": "Male",
            "temperature": 36.5,
            "unit": "C",
        }
        result = await device.send_to_cloud(sample_data)
        print(f"Upload result: {'Success' if result else 'Failed'}")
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

            # Upload to cloud
            print("\nUploading to cloud...")
            result = await device.send_to_cloud(data)

            if result:
                print("Data uploaded successfully!")
            else:
                print("Failed to upload data!")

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
