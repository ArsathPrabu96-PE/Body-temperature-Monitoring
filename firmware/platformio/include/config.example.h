/**
 * Configuration Template
 * Copy this file to config.h and fill in your values
 * 
 * DO NOT commit config.h with actual credentials!
 */

#ifndef CONFIG_EXAMPLE_H
#define CONFIG_EXAMPLE_H

// ====================
// REQUIRED CONFIGURATION
// ====================

// WiFi Configuration
#define WIFI_SSID "YOUR_WIFI_SSID"          // Replace with your WiFi name
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"    // Replace with your WiFi password

// Backend Server Configuration
#define BACKEND_SERVER "http://YOUR_SERVER_IP:8002"  // Replace with your server IP

// Device Configuration
#define DEVICE_ID "ESP32_TEMP_XXXX"          // Replace with your unique device ID

// ====================
// OPTIONAL CONFIGURATION
// ====================

// I2C Configuration (default)
#define I2C_SDA 21
#define I2C_SCL 22
#define I2C_FREQ 400000

// Sensor I2C Addresses (default)
#define MLX90614_I2C_ADDR 0x5A
#define SSD1306_I2C_ADDR 0x3C

// GPIO Configuration
#define BUTTON_GPIO 4
#define SENSOR_BUTTON_GPIO 14
#define PREV_BUTTON_GPIO 5
#define REFRESH_BUTTON_GPIO 16
#define LED_GPIO 13
#define BUZZER_GPIO 12
#define FEVER_LED_GPIO 15

// Temperature Thresholds
#define FEVER_THRESHOLD 37.5
#define NORMAL_TEMP_MIN 35.0
#define NORMAL_TEMP_MAX 37.4

// Display Configuration
#define OLED_WIDTH 128
#define OLED_HEIGHT 64

#endif // CONFIG_EXAMPLE_H
