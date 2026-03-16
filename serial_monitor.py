"""
Simple Serial Monitor for ESP32 MicroPython
Usage: py serial_monitor.py
"""

import serial
import serial.tools.list_ports

def list_ports():
    """List all available COM ports"""
    ports = serial.tools.list_ports.comports()
    print("Available COM ports:")
    for port in ports:
        print(f"  {port.device} - {port.description}")
    return ports

def monitor_serial(port='COM11', baudrate=115200):
    """Monitor serial output from ESP32"""
    try:
        ser = serial.Serial(port, baudrate, timeout=1)
        print(f"Connected to {port} at {baudrate} baud")
        print("Press Ctrl+C to exit\n")
        print("-" * 50)
        
        while True:
            if ser.in_waiting:
                line = ser.readline().decode('utf-8', errors='ignore').rstrip()
                print(line)
            # Small delay to prevent CPU hogging
            import time
            time.sleep(0.01)
            
    except serial.SerialException as e:
        print(f"Error: {e}")
    except KeyboardInterrupt:
        print("\nDisconnected.")
    finally:
        if 'ser' in locals():
            ser.close()

if __name__ == "__main__":
    import sys
    
    # Get port from command line or use default
    port = sys.argv[1] if len(sys.argv) > 1 else 'COM11'
    baudrate = int(sys.argv[2]) if len(sys.argv) > 2 else 115200
    
    # First list available ports
    list_ports()
    print()
    
    # Then start monitoring
    monitor_serial(port, baudrate)
