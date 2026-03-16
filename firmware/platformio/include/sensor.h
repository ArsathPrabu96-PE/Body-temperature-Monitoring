/**
 * Sensor Driver Header
 * MLX90614 Infrared Temperature Sensor
 */

#ifndef SENSOR_H
#define SENSOR_H

#include <Arduino.h>
#include <Adafruit_MLX90614.h>
#include "config.h"

class TemperatureSensor {
private:
    Adafruit_MLX90614 mlx;
    bool initialized;
    float lastTemperature;
    unsigned long lastReadTime;
    
public:
    TemperatureSensor() : initialized(false), lastTemperature(0.0), lastReadTime(0) {}
    
    bool begin() {
        Serial.println("Initializing MLX90614 sensor...");
        
        // Use the I2C interface that's already running
        if (!mlx.begin(MLX90614_I2C_ADDR, &Wire)) {
            Serial.println("Error: Could not find MLX90614 sensor!");
            return false;
        }
        
        Serial.println("MLX90614 initialized successfully");
        
        // Try to read emissivity - may return NaN on some sensors
        float emissivity = mlx.readEmissivity();
        Serial.print("Emissivity: ");
        Serial.println(emissivity);
        
        // Set default emissivity for human skin (0.98)
        mlx.writeEmissivity(0.98);
        Serial.println("Emissivity set to 0.98 for human skin");
        
        initialized = true;
        return true;
    }
    
    float readTemperature(uint8_t samples = 3) {
        if (!initialized) {
            Serial.println("Error: Sensor not initialized");
            return -999.0;
        }
        
        float sum = 0.0;
        int validCount = 0;
        
        for (uint8_t i = 0; i < samples; i++) {
            float temp = mlx.readObjectTempC();
            // Extended range for high temperature detection (20-100°C)
            if (!isnan(temp) && temp > 20.0 && temp < 100.0) {
                sum += temp;
                validCount++;
            }
            delay(50);
        }
        
        if (validCount == 0) {
            Serial.println("Error: No valid temperature readings");
            return -999.0;
        }
        
        float avgTemp = sum / validCount;
        
        if (!isValidTemperature(avgTemp)) {
            Serial.printf("Invalid temperature reading: %.2f\n", avgTemp);
            return -999.0;
        }
        
        lastTemperature = avgTemp;
        lastReadTime = millis();
        
        return avgTemp;
    }
    
    float readAmbientTemperature() {
        if (!initialized) return -999.0;
        return mlx.readAmbientTempC();
    }
    
    bool isValidTemperature(float temp) {
        // Extended range for high temperature detection: 25-100°C
        return (temp >= 25.0 && temp <= 100.0);
    }
    
    bool isFever(float temp) {
        return temp >= FEVER_THRESHOLD;
    }
    
    float getLastTemperature() {
        return lastTemperature;
    }
    
    unsigned long getTimeSinceLastRead() {
        return millis() - lastReadTime;
    }
    
    bool isInitialized() {
        return initialized;
    }
};

#endif // SENSOR_H
