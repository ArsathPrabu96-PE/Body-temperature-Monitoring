"""
Build All Script
Builds all components of the Temperature Monitor SDK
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


def run_command(cmd, cwd=None, check=True):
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
    if check and result.returncode != 0:
        print(f"Command failed with return code {result.returncode}")
        return False
    return True


def build_python_sdk():
    """Build Python SDK package"""
    print_section("Building Python SDK")

    sdk_dir = Path(__file__).parent.parent / "temperature_monitor_sdk"

    # Install build dependencies
    run_command([sys.executable, "-m", "pip", "install", "--upgrade", "build"], check=False)

    # Build package
    if run_command([sys.executable, "-m", "build"], cwd=sdk_dir):
        print("Python SDK built successfully!")
        return True
    return False


def build_firmware():
    """Build ESP32 Firmware"""
    print_section("Building ESP32 Firmware")

    firmware_dir = Path(__file__).parent.parent / "temperature_monitor_sdk" / "firmware"

    # Check if platformio is installed
    if not shutil.which("pio"):
        print("PlatformIO not found. Installing...")
        run_command([sys.executable, "-m", "pip", "install", "platformio"])

    # Build firmware
    if run_command(["pio", "run"], cwd=firmware_dir):
        print("Firmware built successfully!")
        return True
    return False


def build_backend():
    """Build Backend"""
    print_section("Building Backend")

    backend_dir = Path(__file__).parent.parent / ".." / "backend" / "fastapi_server"

    # Install dependencies
    if not run_command([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], cwd=backend_dir):
        return False

    print("Backend dependencies installed successfully!")
    return True


def build_dashboard():
    """Build React Dashboard"""
    print_section("Building React Dashboard")

    dashboard_dir = Path(__file__).parent.parent / ".." / "dashboard" / "react_iot_dashboard"

    # Check if npm is available
    if not shutil.which("npm"):
        print("npm not found. Please install Node.js and npm.")
        return False

    # Install dependencies and build
    if not run_command("npm install", cwd=dashboard_dir):
        return False

    if not run_command("npm run build", cwd=dashboard_dir):
        return False

    print("Dashboard built successfully!")
    return True


def main():
    """Main build function"""
    print("Temperature Monitor SDK - Build All")
    print(f"Python: {sys.version}")

    results = {}

    # Build all components
    results["Python SDK"] = build_python_sdk()
    results["ESP32 Firmware"] = build_firmware()
    results["Backend"] = build_backend()
    results["Dashboard"] = build_dashboard()

    # Print summary
    print_section("Build Summary")
    for component, success in results.items():
        status = "✓ SUCCESS" if success else "✗ FAILED"
        print(f"{component}: {status}")

    # Return overall success
    return all(results.values())


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
