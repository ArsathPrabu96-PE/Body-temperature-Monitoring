/**
 * Application Configuration
 */

const config = {
  // API Base URL - Update this to your backend server
  // Note: Must include /api suffix to match backend routes
  // For local development use: http://localhost:8000/api
  // For ESP32/Network access use: http://YOUR_ESP32_IP:8000/api
  API_BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8002/api',
  
  // ESP32 Device IP Address - used for direct device communication
  // Update this to match your ESP32 IP address
  ESP32_IP: process.env.REACT_APP_ESP32_IP || 'YOUR_ESP32_IP',
  
  // Refresh interval in milliseconds (1 second = 1000ms for live temperature)
  REFRESH_INTERVAL: 1000,
  
  // Temperature thresholds (in Celsius)
  TEMPERATURE_THRESHOLDS: {
    NORMAL_MAX: 37.5,
    FEVER: 38.0,
  },
  
  // Chart settings
  CHART: {
    MAX_DATA_POINTS: 10,
  },

  // Default patient data - must match ESP32 device ID
  DEFAULT_DEVICE_ID: 'ESP32_TEMP_XXXX',
};

export default config;
