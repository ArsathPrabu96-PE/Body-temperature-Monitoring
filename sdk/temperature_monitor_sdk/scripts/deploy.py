"""
Deploy Script
Deploys all components of the Temperature Monitor SDK
"""

import os
import sys
import subprocess
import shutil
from pathlib import Path
import time


def print_section(title):
    """Print a section header"""
    print("\n" + "=" * 60)
    print(f" {title}")
    print("=" * 60)


def run_command(cmd, cwd=None, check=True, shell=False):
    """Run a shell command"""
    print(f"Running: {cmd if isinstance(cmd, str) else ' '.join(cmd)}")
    result = subprocess.run(
        cmd if isinstance(cmd, (list, tuple)) else cmd,
        cwd=cwd,
        shell=shell,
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


def deploy_firmware(port=None):
    """Deploy firmware to ESP32"""
    print_section("Deploying ESP32 Firmware")

    firmware_dir = Path(__file__).parent.parent.parent / "firmware" / "platformio"

    if port is None:
        # Try to detect port
        if sys.platform == "win32":
            port = "COM3"
        else:
            port = "/dev/ttyUSB0"

    # Upload firmware
    cmd = ["pio", "run", "--target", "upload", "--port", port]
    if run_command(cmd, cwd=firmware_dir):
        print("Firmware deployed successfully!")
        return True
    return False


def start_backend(host="0.0.0.0", port=8000):
    """Start backend server"""
    print_section(f"Starting Backend Server on {host}:{port}")

    backend_dir = Path(__file__).parent.parent.parent / "backend" / "fastapi_server"

    # Start server in background
    cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", host, "--port", str(port), "--reload"]

    print(f"Starting: {' '.join(cmd)}")
    subprocess.Popen(
        cmd,
        cwd=backend_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    print(f"Backend server started on http://{host}:{port}")
    return True


def start_dashboard(port=3000):
    """Start React dashboard"""
    print_section(f"Starting Dashboard on port {port}")

    dashboard_dir = Path(__file__).parent.parent.parent / "dashboard" / "react_iot_dashboard"

    # Start React dev server
    cmd = ["npm", "start"]

    print(f"Starting: {' '.join(cmd)}")
    subprocess.Popen(
        cmd,
        cwd=dashboard_dir,
        shell=(sys.platform == "win32")
    )

    print(f"Dashboard starting on http://localhost:{port}")
    return True


def deploy_all(backend_port=8000, dashboard_port=3000, firmware_port=None):
    """Deploy all components"""
    print("Temperature Monitor SDK - Deploy All")

    results = {}

    # Deploy firmware (optional)
    if firmware_port is not None:
        results["Firmware"] = deploy_firmware(firmware_port)

    # Start backend
    results["Backend"] = start_backend(port=backend_port)

    # Wait for backend to start
    time.sleep(2)

    # Start dashboard
    results["Dashboard"] = start_dashboard(dashboard_port)

    # Print summary
    print_section("Deploy Summary")
    for component, success in results.items():
        status = "✓ SUCCESS" if success else "✗ FAILED"
        print(f"{component}: {status}")

    print("\nDeployment complete!")
    print(f"Backend: http://localhost:{backend_port}")
    print(f"Dashboard: http://localhost:{dashboard_port}")

    return True


def main():
    """Main deploy function"""
    import argparse

    parser = argparse.ArgumentParser(description="Deploy Temperature Monitor SDK")
    parser.add_argument("--backend-port", type=int, default=8000, help="Backend port")
    parser.add_argument("--dashboard-port", type=int, default=3000, help="Dashboard port")
    parser.add_argument("--firmware-port", type=str, help="Firmware upload port")
    parser.add_argument("--skip-firmware", action="store_true", help="Skip firmware deployment")

    args = parser.parse_args()

    if args.skip_firmware:
        args.firmware_port = None

    return deploy_all(
        backend_port=args.backend_port,
        dashboard_port=args.dashboard_port,
        firmware_port=args.firmware_port
    )


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
