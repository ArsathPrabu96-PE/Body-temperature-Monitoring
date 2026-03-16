#!/usr/bin/env python3
"""
SDK Gateway Entry Point
Continuously scans for BLE devices and uploads temperature data
"""

import asyncio
import os
import sys

# Add SDK to path
sys.path.insert(0, '/app')
sys.path.insert(0, '/app/python_ble_sdk')

from python_ble_sdk.device import TemperatureDevice


async def main():
    """Main SDK gateway loop"""
    api_url = os.getenv('API_BASE_URL', 'http://localhost:8000')
    print(f"SDK Gateway starting - API: {api_url}")
    
    device = TemperatureDevice()
    
    # Set up temperature callback
    def on_temp(data):
        print(f"Temperature reading: {data.get('temperature', 0)}°C")
        print(f"Patient: {data.get('name', 'Unknown')}")
    
    device.on_temperature = on_temp
    
    # Set up connect callback
    def on_connect(addr):
        print(f"Connected to {addr}")
    
    device.on_connect = on_connect
    
    # Set up disconnect callback
    def on_disconnect():
        print("Device disconnected")
    
    device.on_disconnect = on_disconnect
    
    while True:
        try:
            print("Scanning for temperature devices...")
            
            # Find and connect to device
            if await device.connect():
                print("Connected successfully!")
                
                # Start monitoring
                await device.start_monitoring(interval=5)
                
                # Keep running
                while device.is_connected():
                    await asyncio.sleep(1)
            
            # Wait before retrying
            print("Connection lost or failed, retrying in 5 seconds...")
            await asyncio.sleep(5)
            
        except Exception as e:
            print(f"Error: {e}")
            await asyncio.sleep(5)


if __name__ == "__main__":
    asyncio.run(main())
