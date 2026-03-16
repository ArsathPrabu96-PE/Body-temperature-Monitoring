"""
Cloud Uploader - Upload temperature data to cloud backend
"""

import logging
import time
from typing import Dict, Optional, List
import requests

from ..config import SDKConfig

logger = logging.getLogger(__name__)


class CloudUploader:
    """Uploader for sending temperature data to cloud backend"""

    def __init__(self, config: Optional[SDKConfig] = None):
        self.config = config or SDKConfig()
        self.api_base_url = self.config.api_base_url.rstrip('/')
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json'
        })
        if self.config.api_key:
            self.session.headers.update({
                'X-API-Key': self.config.api_key
            })

    def _make_request(self, method: str, endpoint: str, **kwargs) -> Optional[requests.Response]:
        """Make HTTP request with error handling and retry logic

        Args:
            method: HTTP method
            endpoint: API endpoint
            **kwargs: Additional arguments for requests

        Returns:
            Response object or None on failure
        """
        url = f"{self.api_base_url}{endpoint}"
        max_retries = self.config.retry_attempts
        retry_delay = 1

        for attempt in range(max_retries):
            try:
                response = self.session.request(method, url, **kwargs)
                return response
            except requests.exceptions.Timeout:
                logger.warning(f"Request timeout (attempt {attempt + 1}/{max_retries})")
                if attempt < max_retries - 1:
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
            except requests.exceptions.ConnectionError as e:
                logger.warning(f"Connection error (attempt {attempt + 1}/{max_retries}): {e}")
                if attempt < max_retries - 1:
                    time.sleep(retry_delay)
                    retry_delay *= 2
            except Exception as e:
                logger.error(f"Unexpected error during request: {e}")
                return None

        logger.error(f"All {max_retries} retry attempts failed for {method} {endpoint}")
        return None

    def upload_temperature(self, data: Dict) -> bool:
        """Upload temperature data to backend

        Args:
            data: Temperature data dictionary

        Returns:
            True if successful
        """
        endpoint = f"/temperature"

        try:
            response = self._make_request("POST", endpoint, json=data, timeout=self.config.api_timeout)

            if response is None:
                logger.error("Failed to upload temperature: Request failed")
                return False

            if response.status_code in [200, 201]:
                logger.info(f"Temperature uploaded successfully: {response.json()}")
                return True
            else:
                logger.error(f"Failed to upload temperature: {response.status_code} - {response.text}")
                return False

        except Exception as e:
            logger.error(f"Error uploading temperature: {e}")
            return False

    def upload_batch(self, data_list: List[Dict]) -> bool:
        """Upload batch of temperature data

        Args:
            data_list: List of temperature data dictionaries

        Returns:
            True if successful
        """
        endpoint = f"/temperature/batch"

        try:
            response = self._make_request("POST", endpoint, json=data_list, timeout=self.config.api_timeout)

            if response is None:
                logger.error("Failed to upload batch: Request failed")
                return False

            if response.status_code in [200, 201]:
                logger.info(f"Batch uploaded successfully: {len(data_list)} records")
                return True
            else:
                logger.error(f"Failed to upload batch: {response.status_code}")
                return False

        except Exception as e:
            logger.error(f"Error uploading batch: {e}")
            return False

    def register_patient(self, patient_data: Dict) -> Optional[int]:
        """Register a new patient

        Args:
            patient_data: Patient information dictionary

        Returns:
            Patient ID if successful, None otherwise
        """
        endpoint = f"/patient"

        try:
            response = self._make_request("POST", endpoint, json=patient_data, timeout=self.config.api_timeout)

            if response is None:
                logger.error("Failed to register patient: Request failed")
                return None

            if response.status_code in [200, 201]:
                result = response.json()
                logger.info(f"Patient registered successfully: {result}")
                return result.get("id")
            else:
                logger.error(f"Failed to register patient: {response.status_code}")
                return None

        except Exception as e:
            logger.error(f"Error registering patient: {e}")
            return None

    def get_devices(self) -> List:
        """Get list of registered devices

        Returns:
            List of devices
        """
        endpoint = f"/devices"

        try:
            response = self._make_request("GET", endpoint, timeout=self.config.api_timeout)

            if response is None:
                logger.error("Failed to get devices: Request failed")
                return []

            if response.status_code == 200:
                return response.json()
            else:
                logger.error(f"Failed to get devices: {response.status_code}")
                return []

        except Exception as e:
            logger.error(f"Error getting devices: {e}")
            return []

    def get_temperature_history(self, device_id: str = None, limit: int = 100) -> List:
        """Get temperature history

        Args:
            device_id: Device ID to filter by
            limit: Maximum number of records

        Returns:
            List of temperature records
        """
        endpoint = f"/history"

        params = {"limit": limit}
        if device_id:
            params["device_id"] = device_id

        try:
            response = self._make_request("GET", endpoint, params=params, timeout=self.config.api_timeout)

            if response is None:
                logger.error("Failed to get history: Request failed")
                return []

            if response.status_code == 200:
                return response.json()
            else:
                logger.error(f"Failed to get history: {response.status_code}")
                return []

        except Exception as e:
            logger.error(f"Error getting history: {e}")
            return []

    def check_connection(self) -> bool:
        """Check if backend is reachable

        Returns:
            True if connected
        """
        endpoint = f"/devices"

        try:
            response = self._make_request("GET", endpoint, timeout=5)
            return response is not None and response.status_code in [200, 404]
        except Exception as e:
            logger.error(f"Error checking connection: {e}")
            return False


def upload_temperature_data(data: Dict) -> bool:
    """Convenience function to upload temperature data

    Args:
        data: Temperature data

    Returns:
        True if successful
    """
    uploader = CloudUploader()
    return uploader.upload_temperature(data)
