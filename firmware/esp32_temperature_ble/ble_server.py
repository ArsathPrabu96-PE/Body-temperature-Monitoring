"""
BLE GATT Server for ESP32 Temperature Monitoring
"""

import ubluetooth
import struct
import json
import time
from config import (
    BLE_DEVICE_NAME,
    BLE_SERVICE_UUID,
    BLE_CHARACTERISTIC_UUID,
    DEVICE_ID
)

# Global BLE instance
ble = ubluetooth.BLE()

# Connection state
is_connected = False
connected_device = None

# Characteristic handle (will be set when service is registered)
_char_handle = None

# Temperature data storage
current_data = {
    "device_id": DEVICE_ID,
    "name": "Unknown",
    "age": 0,
    "gender": "Unknown",
    "temperature": 0.0,
    "unit": "C",
    "timestamp": ""
}


def _generate_advertising_data():
    """Generate advertising data"""
    adv_data = ubluetooth.advertise_data(
        name=BLE_DEVICE_NAME,
        services=[BLE_SERVICE_UUID]
    )
    return adv_data


def ble_irq(event, data):
    """BLE interrupt handler
    
    Args:
        event: BLE event type
        data: Event data
    """
    global is_connected, connected_device
    
    if event == 1:  # IRQ_CONNECTION_START
        print("BLE: Connection started")
        is_connected = True
    
    elif event == 2:  # IRQ_CONNECTION_END
        print("BLE: Connection ended")
        is_connected = False
        connected_device = None
    
    elif event == 3:  # IRQ_GATTS_WRITE
        conn_handle, attr_handle = data
        print(f"BLE: Write to characteristic {attr_handle}")
    
    elif event == 4:  # IRQ_GATTS_READ_REQUEST
        conn_handle, attr_handle = data
        print(f"BLE: Read request on characteristic {attr_handle}")


def init_ble():
    """Initialize BLE"""
    print("Initializing BLE...")
    ble.active(True)
    ble.irq(ble_irq)
    print(f"BLE: Active with name {BLE_DEVICE_NAME}")


def start_advertising():
    """Start BLE advertising"""
    print("Starting BLE advertising...")
    adv_data = _generate_advertising_data()
    ble.gap_advertise(100000, adv_data)  # 100ms interval
    print("BLE: Advertising started")


def stop_advertising():
    """Stop BLE advertising"""
    print("Stopping BLE advertising...")
    ble.gap_advertise(None)


def register_gatt_service():
    """Register GATT service and characteristic"""
    print("Registering GATT service...")
    
    # Create service
    services = ble.gatts_register([{
        "uuid": BLE_SERVICE_UUID,
        "characteristics": [{
            "uuid": BLE_CHARACTERISTIC_UUID,
            "properties": 0x03,  # Read + Write
            "permissions": 0x01   # Read
        }]
    }])
    
    # Store the characteristic handle for later use
    global _char_handle
    if services and len(services) > 0:
        _char_handle = services[0]  # First characteristic in first service
    
    print(f"BLE: Service registered - {BLE_SERVICE_UUID}")
    print(f"BLE: Characteristic registered - {BLE_CHARACTERISTIC_UUID} (handle: {_char_handle})")


def update_temperature_data(name, age, gender, temperature):
    """Update temperature data
    
    Args:
        name: Patient name
        age: Patient age
        gender: Patient gender
        temperature: Body temperature
    """
    from machine import RTC
    
    # Get timestamp
    rtc = RTC()
    dt = rtc.datetime()
    timestamp = "{:04d}-{:02d}-{:02d}T{:02d}:{:02d}:{:02d}".format(
        dt[0], dt[1], dt[2], dt[4], dt[5], dt[6]
    )
    
    # Update data
    current_data["name"] = name
    current_data["age"] = age
    current_data["gender"] = gender
    current_data["temperature"] = temperature
    current_data["timestamp"] = timestamp
    
    # Broadcast via BLE
    broadcast_temperature_data()


def broadcast_temperature_data():
    """Broadcast temperature data via BLE characteristic"""
    json_data = json.dumps(current_data)
    
    # Ensure data fits in characteristic (max 512 bytes for ESP32)
    if len(json_data) > 500:
        json_data = json_data[:500]
    
    # Convert to bytes
    data_bytes = json_data.encode('utf-8')
    
    # Get characteristic handle dynamically
    char_handle = _get_characteristic_handle()
    
    # Update characteristic value
    try:
        ble.gatts_write(char_handle, data_bytes)
        print(f"BLE: Broadcast data - {json_data[:50]}...")
    except Exception as e:
        print(f"BLE: Error broadcasting data: {e}")


def get_temperature_data():
    """Get current temperature data
    
    Returns:
        Dictionary with temperature data
    """
    return current_data


def read_from_characteristic():
    """Read data from BLE characteristic (simulated for MicroPython)
    
    Returns:
        JSON string from characteristic
    """
    char_handle = _get_characteristic_handle()
    try:
        data = ble.gatts_read(char_handle)
        if data:
            return data.decode('utf-8')
    except Exception as e:
        print(f"BLE: Error reading characteristic: {e}")
    return None


def write_to_characteristic(json_data):
    """Write data to BLE characteristic
    
    Args:
        json_data: JSON string to write
    """
    try:
        data = json.loads(json_data)
        
        # Update patient info if received
        if "name" in data:
            current_data["name"] = data["name"]
        if "age" in data:
            current_data["age"] = data["age"]
        if "gender" in data:
            current_data["gender"] = data["gender"]
        
        print(f"BLE: Received data - Name: {current_data['name']}, Age: {current_data['age']}, Gender: {current_data['gender']}")
        
    except Exception as e:
        print(f"BLE: Error parsing JSON: {e}")


def reset_ble():
    """Reset BLE settings"""
    print("Resetting BLE...")
    ble.active(False)
    time.sleep_ms(100)
    ble.active(True)
    ble.irq(ble_irq)
    register_gatt_service()
    start_advertising()
    print("BLE: Reset complete")


def get_connection_status():
    """Get BLE connection status
    
    Returns:
        True if connected, False otherwise
    """
    return is_connected


def _get_characteristic_handle():
    """Get the characteristic handle dynamically
    
    Returns:
        Characteristic handle or 1 as fallback
    """
    global _char_handle
    if _char_handle is not None:
        return _char_handle
    # Fallback to default handle
    return 1


def disconnect():
    """Disconnect BLE connection"""
    global is_connected
    try:
        ble.gap_disconnect(0)
        is_connected = False
    except Exception as e:
        print(f"BLE: Error disconnecting: {e}")
