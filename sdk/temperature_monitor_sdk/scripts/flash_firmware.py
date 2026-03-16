"""
Flash Firmware Script
Uploads firmware to ESP32 device
"""

import os
import sys
import subprocess
import shutil
from pathlib import Path


def print_section(title):
    """Print a section header"""
    print("\n" + "=" * 60)
    print(f" {title}")
    print("=" * 60)


def find_esp32_port():
    """Try to find ESP32 port automatically"""
    if sys.platform == "win32":
        # Windows: Check common COM ports
        import serial.tools.list_ports
        ports = list(serial.tools.list_ports.comports())
        for port in ports:
            if "USB" in port.description or "Serial" in port.description:
                return port.device
        return "COM3"
    else:
        # Unix-like: Check /dev/ttyUSB* and /dev/ttyACM*
        for pattern in ["/dev/ttyUSB*", "/dev/ttyACM*", "/dev/cu.*"]:
            import glob
            matches = glob.glob(pattern)
            if matches:
                return matches[0]
        return "/dev/ttyUSB0"


def run_command(cmd, cwd=None):
    """Run a shell command"""
    print(f"Running: {' '.join(cmd) if isinstance(cmd, list) else cmd}")
    result = subprocess.run(
        cmd if isinstance(cmd, list) else cmd.split(),
        cwd=cwd,
        capture_output=True,
        text=True
    )
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print(result.stderr, file=sys.stderr)
    return result.returncode == 0


def check_platformio():
    """Check if PlatformIO is installed"""
    if shutil.which("pio"):
        return True

    print("PlatformIO not found. Installing...")
    result = subprocess.run(
        [sys.executable, "-m", "pip", "install", "platformio"],
        capture_output=True,
        text=True
    )
    if result.returncode == 0:
        print("PlatformIO installed successfully!")
        return True
    print(f"Failed to install PlatformIO: {result.stderr}")
    return False


def build_firmware(firmware_dir):
    """Build firmware before flashing"""
    print("Building firmware...")
    return run_command(["pio", "run"], cwd=firmware_dir)


def flash_firmware(port=None, monitor=False):
    """Flash firmware to ESP32"""
    print_section("Flashing ESP32 Firmware")

    # Get firmware directory
    script_dir = Path(__file__).parent
    firmware_dir = script_dir.parent.parent / "firmware" / "platformio"

    if not firmware_dir.exists():
        print(f"Error: Firmware directory not found: {firmware_dir}")
        return False

    # Check PlatformIO
    if not check_platformio():
        return False

    # Build firmware
    if not build_firmware(firmware_dir):
        print("Firmware build failed!")
        return False

    # Find port if not specified
    if port is None:
        port = find_esp32_port()
        print(f"Auto-detected port: {port}")

    # Flash firmware
    print(f"Flashing firmware to {port}...")
    cmd = ["pio", "run", "--target", "upload", "--port", port]

    if run_command(cmd, cwd=firmware_dir):
        print("Firmware flashed successfully!")

        # Start monitor if requested
        if monitor:
            print("Starting serial monitor...")
            run_command(["pio", "device", "monitor", "--port", port], cwd=firmware_dir)

        return True

    print("Firmware flash failed!")
    return False


def main():
    """Main function"""
    import argparse

    parser = argparse.ArgumentParser(description="Flash firmware to ESP32")
    parser.add_argument("--port", type=str, help="COM port (e.g., COM3 or /dev/ttyUSB0)")
    parser.add_argument("--monitor", action="store_true", help="Start serial monitor after flashing")

    args = parser.parse_args()

    return flash_firmware(port=args.port, monitor=args.monitor)


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
