/**
 * Display Driver Header
 * SSD1306 OLED Display
 */

#ifndef DISPLAY_H
#define DISPLAY_H

#include <Arduino.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "config.h"

class Display {
private:
    Adafruit_SSD1306* display;
    bool initialized;
    int displayState; // 0: name, 1: temperature, 2: pairing status
    unsigned long lastStateChange;
    String currentName;
    float currentTemperature;
    bool isConnected;
    
public:
    Display() : display(nullptr), initialized(false), displayState(0), lastStateChange(0), currentTemperature(0.0), isConnected(false) {}
    
    bool begin() {
        Serial.println("Initializing SSD1306 display...");
        
        // Use existing I2C interface - handle reset pin properly
        if (OLED_RST_PIN > 0) {
            // Use GPIO reset pin
            display = new Adafruit_SSD1306(OLED_WIDTH, OLED_HEIGHT, &Wire, OLED_RST_PIN);
            
            // Reset the OLED display
            pinMode(OLED_RST_PIN, OUTPUT);
            digitalWrite(OLED_RST_PIN, HIGH);
            delay(10);
            digitalWrite(OLED_RST_PIN, LOW);
            delay(10);
            digitalWrite(OLED_RST_PIN, HIGH);
            delay(10);
        } else {
            // No reset pin - create display without reset
            display = new Adafruit_SSD1306(OLED_WIDTH, OLED_HEIGHT, &Wire);
        }
        
        if (!display->begin(SSD1306_SWITCHCAPVCC, SSD1306_I2C_ADDR, false, false)) {
            Serial.println("Error: SSD1306 allocation failed");
            return false;
        }
        
        // Wait for display to stabilize
        delay(100);
        
        display->clearDisplay();
        display->display();
        
        display->setTextSize(1);
        display->setTextColor(SSD1306_WHITE);
        
        // Show test pattern to verify display works
        display->clearDisplay();
        display->setTextSize(2);
        display->setCursor(10, 20);
        display->println("TEST");
        display->display();
        delay(500);
        
        initialized = true;
        
        Serial.println("SSD1306 initialized successfully");
        return true;
    }
    
    void displaySequential(const String& name, float temperature, bool connected) {
        if (!initialized || !display) return;
        
        currentName = name;
        currentTemperature = temperature;
        isConnected = connected;
        
        // Always show temperature display (no rotation)
        display->clearDisplay();
        display->setTextColor(SSD1306_WHITE);
        
        // Show patient name (truncated if too long)
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->print("Patient: ");
        if (name.length() > 12) {
            display->println(name.substring(0, 12));
        } else {
            display->println(name);
        }
        
        // Show temperature prominently
        display->setTextSize(3);
        display->setCursor(5, 18);
        display->print(temperature, 1);
        display->setTextSize(2);
        display->println(" C");
        
        // Show status - improved thresholds
        display->setTextSize(1);
        display->setCursor(0, 50);
        if (temperature <= 0.0) {
            display->print("Status: WAIT");
        } else if (temperature >= FEVER_THRESHOLD) {
            display->print("ALERT: FEVER!");
        } else if (temperature >= 36.1) {
            display->print("Status: NORMAL");
        } else {
            display->print("Status: LOW");
        }
        
        // Show BLE status on the right
        display->setCursor(80, 50);
        if (connected) {
            display->print("BLE:ON");
        } else {
            display->print("BLE:OFF");
        }
        
        display->display();
    }
    
    // Enhanced display with full patient details (name, age, gender, temperature)
    // Also shows patient count and current patient index
    void displayPatientDetails(const String& name, int age, const String& gender, float temperature, bool connected, int patientCount = 0, int currentIndex = 0) {
        Serial.printf("DISPLAY: Updating OLED with patient: %s, Age: %d, Gender: %s, Temp: %.1f, Count: %d, Index: %d\n", name.c_str(), age, gender.c_str(), temperature, patientCount, currentIndex);
        if (!initialized || !display) {
            Serial.println("DISPLAY: Not initialized, skipping update");
            return;
        }
        
        currentName = name;
        currentTemperature = temperature;
        isConnected = connected;
        
        display->clearDisplay();
        display->setTextColor(SSD1306_WHITE);
        
        // Show patient name first (truncated to fit)
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->print("Name: ");
        if (name.length() > 10) {
            display->println(name.substring(0, 10));
        } else {
            display->println(name);
        }
        
        // Show patient count at end of first line (right side)
        if (patientCount > 0) {
            display->setCursor(90, 0);
            display->printf("%d/%d", currentIndex + 1, patientCount);
        }
        
        // Show age and gender on second line
        display->setCursor(0, 10);
        display->print("Age: ");
        display->print(age);
        display->print(" ");
        display->print(gender.substring(0, 1));
        
        // Show device ID on right side
        display->setCursor(70, 10);
        display->print("ID:");
        
        // Show temperature prominently
        display->setTextSize(3);
        display->setCursor(5, 24);
        display->print(temperature, 1);
        display->setTextSize(2);
        display->println(" C");
        
        // Show status - improved thresholds matching frontend
        display->setTextSize(1);
        display->setCursor(0, 48);
        if (temperature <= 0.0) {
            display->print("Status: WAIT");
        } else if (temperature >= FEVER_THRESHOLD) {
            display->print("ALERT: FEVER!");
        } else if (temperature >= 36.1) {
            display->print("Status: NORMAL");
        } else {
            display->print("Status: LOW");
        }
        
        // Show WiFi status on the right
        display->setCursor(85, 48);
        if (connected) {
            display->print("WiFi");
        } else {
            display->print("OFF");
        }
        
        display->display();
    }
    
    void displayTemperature(const String& name, int age, const String& gender, float temperature) {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(1);
        display->setTextColor(SSD1306_WHITE);
        
        display->setCursor(0, 0);
        display->print("Name: ");
        display->println(name.substring(0, 8));
        
        display->setCursor(0, 10);
        display->print("Age: ");
        display->println(age);
        
        display->setCursor(0, 20);
        display->print("Gender: ");
        display->println(gender.substring(0, 6));
        
        display->setTextSize(2);
        display->setCursor(0, 35);
        display->print("Temp: ");
        display->print(temperature, 1);
        display->println(" C");
        
        display->setTextSize(1);
        display->setCursor(0, 55);
        
        if (temperature >= FEVER_THRESHOLD) {
            display->println("ALERT: FEVER!");
        } else if (temperature >= NORMAL_TEMP_MAX) {
            display->println("Status: HIGH");
        } else {
            display->println("Status: NORMAL");
        }
        
        display->display();
    }
    
    void showStartup() {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setCursor(10, 20);
        display->println("IoT Temp");
        display->setCursor(10, 40);
        display->println("Monitor");
        display->display();
    }
    
    void showError(const String& message) {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->println("ERROR:");
        display->println(message);
        display->display();
    }
    
    void showBLEStatus(bool connected, const String& deviceName) {
        if (!initialized || !display) return;
        
        display->setTextSize(1);
        display->setCursor(80, 50);
        if (connected) {
            display->print("BLE: ON");
        } else {
            display->print("BLE: WAIT");
        }
        display->display();
    }
    
    void showWelcome() {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setTextColor(SSD1306_WHITE);
        display->setCursor(15, 10);
        display->println("Welcome");
        display->setTextSize(1);
        display->setCursor(20, 40);
        display->println("BLE Pairing...");
        display->display();
    }
    
    void showBLEWaiting() {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setTextColor(SSD1306_WHITE);
        display->setCursor(10, 10);
        display->println("Waiting");
        display->setTextSize(1);
        display->setCursor(10, 35);
        display->println("for Device");
        display->setCursor(20, 50);
        display->println("Connection");
        display->display();
    }
    
    void showSensing() {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setTextColor(SSD1306_WHITE);
        display->setCursor(20, 10);
        display->println("SENSING");
        display->setTextSize(1);
        display->setCursor(25, 35);
        display->println("Please wait...");
        display->setCursor(30, 50);
        display->println("5 seconds");
        display->display();
    }
    
    // Show refreshing message when manually refreshing patient list
    void showRefreshing() {
        if (!initialized || !display) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setTextColor(SSD1306_WHITE);
        display->setCursor(15, 10);
        display->println("REFRESH");
        display->setTextSize(1);
        display->setCursor(20, 35);
        display->println("Loading...");
        display->setCursor(15, 50);
        display->println("Patient List");
        display->display();
    }
    
    void clear() {
        if (display) {
            display->clearDisplay();
            display->display();
        }
    }
    
    bool isInitialized() {
        return initialized;
    }
};

#endif // DISPLAY_H
