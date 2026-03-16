"""
Setup script for Temperature Monitor SDK
"""

from setuptools import setup, find_packages
import os

# Read version from version.py
def get_version():
    with open("version.py", "r") as f:
        for line in f:
            if line.startswith("__version__"):
                return line.split("=")[1].strip().strip('"').strip("'")
    return "1.0.0"

# Read README
def get_readme():
    with open("README.md", "r", encoding="utf-8") as f:
        return f.read()

# Read requirements
def get_requirements():
    with open("requirements.txt", "r", encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip() and not line.startswith("#")]


setup(
    name="temperature-monitor-sdk",
    version=get_version(),
    author="Body Temperature Monitoring Team",
    author_email="support@temperature-monitor.io",
    description="A comprehensive SDK for the Body Temperature Monitoring IoT Platform",
    long_description=get_readme(),
    long_description_content_type="text/markdown",
    url="https://github.com/temperature-monitor/sdk",
    packages=find_packages(exclude=["examples", "docs", "tests"]),
    classifiers=[
        "Development Status :: 4 - Beta",
        "Intended Audience :: Developers",
        "Intended Audience :: Healthcare Industry",
        "Topic :: Software Development :: Libraries :: Python Modules",
        "Topic :: System :: Hardware :: Hardware Drivers",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.8",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
        "Programming Language :: Python :: 3.12",
        "Environment :: Win32 (MS Windows)",
        "Environment :: X11 Applications",
        "Environment :: MacOS X",
    ],
    python_requires=">=3.8",
    install_requires=get_requirements(),
    extras_require={
        "dev": [
            "pytest>=7.0.0",
            "pytest-cov>=4.0.0",
            "black>=23.0.0",
            "flake8>=6.0.0",
            "mypy>=1.0.0",
            "sphinx>=6.0.0",
            "twine>=4.0.0",
        ],
        "dashboard": [
            "react>=18.0.0",
            "react-dom>=18.0.0",
        ],
        "backend": [
            "fastapi>=0.100.0",
            "uvicorn>=0.23.0",
        ],
    },
    entry_points={
        "console_scripts": [
            "temp-monitor=device.__main__:main",
            "temp-scan=device_scanner:scan_devices",
        ],
    },
    include_package_data=True,
    package_data={
        "temperature_monitor_sdk": ["py.typed"],
    },
    keywords=[
        "iot",
        "temperature",
        "monitoring",
        "healthcare",
        "ble",
        "bluetooth",
        "esp32",
        "sensor",
        "medical",
    ],
    project_urls={
        "Bug Reports": "https://github.com/temperature-monitor/sdk/issues",
        "Source": "https://github.com/temperature-monitor/sdk",
        "Documentation": "https://temperature-monitor-sdk.readthedocs.io",
    },
)
