"""
SDK Version Information
"""

__version__ = "1.0.0"
__version_info__ = (1, 0, 0)
__version_major__ = 1
__version_minor__ = 0
__version_patch__ = 0

# Release types
__version_alpha__ = "alpha"
__version_beta__ = "beta"
__version_rc__ = "rc"
__version_stable__ = "stable"

# API Version
__api_version__ = "v1"

# Firmware Version
__firmware_version__ = "1.0.0"
__firmware_min_version__ = "1.0.0"

# Supported features
FEATURES = {
    "ble": True,
    "cloud_upload": True,
    "real_time_monitoring": True,
    "multi_device": True,
    "alert_system": True,
    "data_export": True,
    "patient_management": True,
}

# Compatibility matrix
COMPATIBILITY = {
    "python": ">=3.8",
    "platformio": ">=6.0",
    "esp32": ">=1.0.0",
    "react": ">=18.0.0",
    "fastapi": ">=0.100.0",
}


def get_version():
    """Return the current SDK version."""
    return __version__


def get_version_info():
    """Return version info as a tuple."""
    return __version_info__


def is_compatible(feature: str) -> bool:
    """Check if a feature is supported."""
    return FEATURES.get(feature, False)


def check_python_version():
    """Check if the current Python version is compatible."""
    import sys

    major, minor = sys.version_info[:2]
    required_major = 3
    required_minor = 8

    if major < required_major or (major == required_major and minor < required_minor):
        return False
    return True
