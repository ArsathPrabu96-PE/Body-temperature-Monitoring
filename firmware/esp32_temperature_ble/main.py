"""
ESP32 Body Temperature Monitoring Device
Main Application File
"""

import machine
import time
import json
from config import (
    I2C_SDA,
    I2C_SCL,
    I2C_FREQ,
    MLX90614_I2C_ADDR,
    SSD1306_I2C_ADDR,
    BUTTON_GPIO,
    DEVICE_ID,
    REFRESH_INTERVAL_MS,
    BUTTON_LONG_PRESS_MS,
    DEFAULT_NAME,
    DEFAULT_AGE,
    DEFAULT_GENDER,
    FEVER_THRESHOLD,
    NORMAL_TEMP_MIN,
    NORMAL_TEMP_MAX
)

# Import drivers
try:
    from mlx90614 import MLX90614
    from ssd1306 import SSD1306
except ImportError as e:
    print(f"Error importing drivers: {e}")
    raise

# Import BLE server
try:
    import ble_server
except ImportError as e:
    print(f"Error importing BLE server: {e}")
    ble_server = None

# Global variables
temp_sensor = None
display = None
button = None

# Patient data
patient_data = {
    "name": DEFAULT_NAME,
    "age": DEFAULT_AGE,
    "gender": DEFAULT_GENDER
}

# System state
is_monitoring = False
button_pressed_time = None
last_temp = 0.0


def init_hardware():
    """Initialize all hardware components"""
    global temp_sensor, display, button
    
    print("Initializing hardware...")
    
    # Initialize I2C bus
    i2c = machine.I2C(0, sda=machine.Pin(I2C_SDA), scl=machine.Pin(I2C_SCL), freq=I2C_FREQ)
    
    # Scan for devices
    devices = i2c.scan()
    print(f"I2C devices found: {[hex(d) for d in devices]}")
    
    # Initialize MLX90614 temperature sensor
    if MLX90614_I2C_ADDR in devices:
        temp_sensor = MLX90614(i2c, MLX90614_I2C_ADDR)
        print("MLX90614 initialized")
    else:
        print("Warning: MLX90614 not found!")
    
    # Initialize SSD1306 display
    if SSD1306_I2C_ADDR in devices:
        display = SSD1306(128, 64, i2c, SSD1306_I2C_ADDR)
        display.fill(0)
        display.show()
        print("SSD1306 initialized")
    else:
        print("Warning: SSD1306 not found!")
    
    # Initialize button (internal pull-up)
    button = machine.Pin(BUTTON_GPIO, machine.Pin.IN, machine.Pin.PULL_UP)
    
    print("Hardware initialization complete")


def init_ble():
    """Initialize BLE server"""
    if ble_server:
        try:
            ble_server.init_ble()
            ble_server.register_gatt_service()
            ble_server.start_advertising()
            print("BLE initialized and advertising")
        except Exception as e:
            print(f"Error initializing BLE: {e}")
    else:
        print("BLE server not available")


def read_temperature():
    """Read temperature from sensor
    
    Returns:
        Temperature in Celsius or None on error
    """
    if temp_sensor:
        try:
            temp = temp_sensor.read_temperature(samples=3)
            if temp_sensor.is_valid_temperature(temp):
                return temp
            else:
                print(f"Invalid temperature reading: {temp}")
        except Exception as e:
            print(f"Error reading temperature: {e}")
    return None


def display_temperature(temp):
    """Display temperature and patient info on OLED
    
    Args:
        temp: Temperature in Celsius
    """
    if display:
        try:
            display.fill(0)
            
            # Display patient info
            display.text("Name: " + patient_data["name"][:8], 0, 0)
            display.text("Age: " + str(patient_data["age"]), 0, 10)
            display.text("Gender: " + patient_data["gender"][:6], 0, 20)
            
            # Display temperature with color based on value
            temp_str = f"Temp: {temp:.1f} C"
            display.text(temp_str, 0, 35)
            
            # Show status indicator
            if temp >= FEVER_THRESHOLD:
                display.text("ALERT!", 80, 35)
            elif temp >= NORMAL_TEMP_MAX:
                display.text("High", 80, 35)
            else:
                display.text("Normal", 70, 35)
            
            # BLE status
            if ble_server:
                connected = ble_server.get_connection_status()
                status = "BLE: ON" if connected else "BLE: WAIT"
                display.text(status, 0, 50)
            
            display.show()
        except Exception as e:
            print(f"Error displaying: {e}")


def broadcast_data(temp):
    """Broadcast data via BLE
    
    Args:
        temp: Temperature in Celsius
    """
    if ble_server:
        try:
            ble_server.update_temperature_data(
                patient_data["name"],
                patient_data["age"],
                patient_data["gender"],
                temp
            )
        except Exception as e:
            print(f"Error broadcasting: {e}")


def check_button():
    """Check button press and handle actions
    
    Returns:
        Button action: "short", "long", or None
    """
    global button_pressed_time
    
    button_value = button.value()
    
    if button_value == 0:  # Button pressed (active low)
        if button_pressed_time is None:
            button_pressed_time = time.ticks_ms()
            print("Button pressed")
    else:  # Button released
        if button_pressed_time is not None:
            press_duration = time.ticks_diff(time.ticks_ms(), button_pressed_time)
            button_pressed_time = None
            
            if press_duration < 100:
                return None
            elif press_duration >= BUTTON_LONG_PRESS_MS:
                print(f"Long press: {press_duration}ms")
                return "long"
            else:
                print(f"Short press: {press_duration}ms")
                return "short"
    
    return None


def handle_button_action(action):
    """Handle button press actions
    
    Args:
        action: Button action string
    """
    if action == "short":
        print("Starting BLE pairing...")
        if ble_server:
            ble_server.start_advertising()
    
    elif action == "long":
        print("Resetting BLE...")
        if ble_server:
            ble_server.reset_ble()


def update_patient_info(name=None, age=None, gender=None):
    """Update patient information
    
    Args:
        name: Patient name
        age: Patient age
        gender: Patient gender
    """
    global patient_data
    
    if name is not None:
        patient_data["name"] = name
    if age is not None:
        patient_data["age"] = age
    if gender is not None:
        patient_data["gender"] = gender
    
    print(f"Patient info updated: {patient_data}")


def main():
    """Main application loop"""
    global is_monitoring, last_temp
    
    print("=" * 50)
    print("ESP32 Body Temperature Monitor")
    print("=" * 50)
    
    # Initialize hardware
    init_hardware()
    
    # Initialize BLE
    init_ble()
    
    # Set initial patient data
    update_patient_info("John", 32, "Male")
    
    print("Starting main loop...")
    
    last_read_time = 0
    
    while True:
        try:
            # Check button
            action = check_button()
            if action:
                handle_button_action(action)
            
            # Read temperature at intervals
            current_time = time.ticks_ms()
            if time.ticks_diff(current_time, last_read_time) >= REFRESH_INTERVAL_MS:
                last_read_time = current_time
                
                # Read temperature
                temp = read_temperature()
                
                if temp is not None:
                    last_temp = temp
                    print(f"Temperature: {temp:.1f} C")
                    
                    # Display on OLED
                    display_temperature(temp)
                    
                    # Broadcast via BLE
                    broadcast_data(temp)
                else:
                    print("Failed to read temperature")
            
            # Small delay to prevent CPU hogging
            time.sleep_ms(50)
            
        except Exception as e:
            print(f"Error in main loop: {e}")
            time.sleep_ms(1000)


# Run main application
if __name__ == "__main__":
    main()
