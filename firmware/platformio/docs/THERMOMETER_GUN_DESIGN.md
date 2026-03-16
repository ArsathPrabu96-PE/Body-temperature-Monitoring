# Smart Contactless Thermometer Gun - Complete Embedded System Design

## Table of Contents
1. [System Overview](#system-overview)
2. [Hardware Components](#hardware-components)
3. [Hardware Connections](#hardware-connections)
4. [Firmware Architecture](#firmware-architecture)
5. [Button Handling](#button-handling)
6. [Temperature Measurement](#temperature-measurement)
7. [OLED Display Interface](#oled-display-interface)
8. [Patient Data Storage](#patient-data-storage)
9. [Alert System](#alert-system)
10. [Error Handling](#error-handling)
11. [IoT Cloud Monitoring](#iot-cloud-monitoring)
12. [Commercial Conversion](#commercial-conversion)
13. [Power Optimization](#power-optimization)
14. [Build & Upload](#build--upload)

---

## 1. System Overview

The Smart Contactless Thermometer Gun is an IoT-enabled medical device prototype designed for non-contact human body temperature measurement. Built on the ESP32 platform, it integrates an MLX90614 infrared temperature sensor, 128x64 OLED display, and a complete patient data management system.

### Key Features
- **Non-contact temperature measurement** using MLX90614 IR sensor
- **5-second trigger hold** to initiate scanning
- **Real-time OLED display** with Patient ID format
- **Alert system** with LED and buzzer indicators
- **20-patient record storage** with timestamps
- **Next/Previous navigation** buttons
- **WiFi connectivity** for cloud upload
- **BLE support** for mobile app integration

---

## 2. Hardware Components

### Microcontroller
- **ESP32 DevKit V1** (or compatible ESP32 module)
- Dual-core 240MHz processor
- 4MB Flash memory
- WiFi + Bluetooth 4.2/BLE

### Sensors
| Component | Model | Interface | Address |
|----------|-------|-----------|---------|
| IR Temperature | MLX90614 | I2C | 0x5A |

### Display
| Component | Model | Interface | Address |
|----------|-------|-----------|---------|
| OLED | SSD1306 128x64 | I2C | 0x3C |

### Indicators
| Component | GPIO | Purpose |
|-----------|------|---------|
| Active Buzzer | GPIO 27 | Audio alerts |
| LED (Status) | GPIO 26 | Visual indicators |

### Input Devices
| Button | GPIO | Function |
|--------|------|----------|
| Button 1 (Next) | GPIO 32 | Next Patient |
| Button 2 (Previous) | GPIO 33 | Previous Patient |
| Button 3 (Trigger) | GPIO 25 | Hold 5s to scan |

---

## 3. Hardware Connections

### Pin Mapping Table

```
┌─────────────────────┬──────────────┬────────────────────────────────────┐
│ Component           │ ESP32 GPIO   │ Notes                              │
├─────────────────────┼──────────────┼────────────────────────────────────┤
│ MLX90614 SDA        │ GPIO 21      │ I2C Data line                     │
│ MLX90614 SCL        │ GPIO 22      │ I2C Clock line                    │
├─────────────────────┼──────────────┼────────────────────────────────────┤
│ OLED Display SDA    │ GPIO 21      │ Shared I2C bus                    │
│ OLED Display SCL     │ GPIO 22      │ Shared I2C bus                   │
├─────────────────────┼──────────────┼────────────────────────────────────┤
│ Buzzer (Positive)   │ GPIO 27      │ Active buzzer, HIGH = ON         │
│ LED (Status)        │ GPIO 26      │ Status LED, HIGH = ON             │
├─────────────────────┼──────────────┼────────────────────────────────────┤
│ Button 1 (Next)    │ GPIO 32      │ Pulled HIGH, LOW = pressed       │
│ Button 2 (Prev)    │ GPIO 33      │ Pulled HIGH, LOW = pressed       │
│ Button 3 (Trigger) │ GPIO 25      │ Pulled HIGH, LOW = pressed       │
├─────────────────────┼──────────────┼────────────────────────────────────┤
│ Power               │ 5V / 3.3V   │ VCC for sensors                   │
│ Ground              │ GND         │ Common ground                     │
└─────────────────────┴──────────────┴────────────────────────────────────┘
```

### Circuit Diagram (ASCII)

```
                    ┌─────────────────────────────┐
                    │      ESP32 DevKit V1        │
                    │                             │
    ┌───────────────┤                             ├───────────────┐
    │   MLX90614    │                             │    BUTTONS    │
    │               │                             │               │
    │  SDA ────────│─── GPIO 21 ────────────────│─── GPIO 32    │ ◄─ Next
    │  SCL ────────│─── GPIO 22 ────────────────│─── GPIO 33    │ ◄─ Prev
    │   VCC ───────│─── 3.3V                    │─── GPIO 25    │ ◄─ Trigger
    │   GND ───────│─── GND                     │               │
    └───────────────┤                             ├───────────────┘
                    │                             │
    ┌───────────────┤                             ├───────────────┐
    │   SSD1306     │                             │   INDICATORS  │
    │   OLED        │                             │               │
    │  SDA ────────│─── GPIO 21 (shared)         │─── GPIO 27    │ ◄─ Buzzer
    │  SCL ────────│─── GPIO 22 (shared)         │─── GPIO 26    │ ◄─ LED
    │  VCC ────────│─── 3.3V                     │               │
    │  GND ────────│─── GND                      │               │
    └───────────────┴─────────────────────────────┴───────────────┘
```

### Power Requirements
- **ESP32**: 5V USB or 3.3V regulator
- **MLX90614**: 3.3V - 5V (typical 3.3V)
- **OLED Display**: 3.3V - 5V (typical 3.3V)
- **Buzzer**: 5V (if using active buzzer)
- **LED**: 3.3V with resistor (220Ω recommended)

---

## 4. Firmware Architecture

### Modular Structure

```
firmware/platformio/
├── src/
│   └── main.cpp              # Main application entry
├── include/
│   ├── config.h              # System configuration
│   ├── sensor.h              # MLX90614 driver
│   ├── display.h             # SSD1306 driver
│   ├── button.h              # Button handling module
│   ├── storage.h             # Patient data storage
│   ├── alert.h               # Alert system
│   └── ble_server.h          # BLE GATT server
└── platformio.ini            # Build configuration
```

### Function Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                      MAIN APPLICATION                        │
├─────────────────────────────────────────────────────────────┤
│  setup()                                                    │
│  ├── initializeSystem()                                     │
│  │   ├── initI2C()                                         │
│  │   ├── initButtons()                                     │
│  │   ├── initLED()                                         │
│  │   ├── tempSensor.begin()                               │
│  │   └── oledDisplay.begin()                               │
│  ├── initWiFi()                                            │
│  ├── initBLE()                                             │
│  └── displayBootScreen()                                   │
├─────────────────────────────────────────────────────────────┤
│  loop()                                                     │
│  ├── handleButtons()                                        │
│  │   ├── handleNextButton()                                │
│  │   ├── handlePrevButton()                                │
│  │   └── handleTriggerButton()                            │
│  ├── checkTriggerHold()     // 5-second long press         │
│  ├── triggerMeasurement()                                 │
│  │   ├── readTemperature()                                 │
│  │   ├── averageTemperature()                              │
│  │   ├── savePatientRecord()                               │
│  │   ├── displayTemperature()                              │
│  │   └── alertSystem()                                     │
│  ├── displayPatientHistory()                               │
│  └── handleBLEClients()                                    │
└─────────────────────────────────────────────────────────────┘
```

### Key Functions

| Function | Purpose |
|----------|---------|
| `initializeSystem()` | Initialize all peripherals |
| `readTemperature()` | Read from MLX90614 |
| `averageTemperature()` | Calculate average from samples |
| `displayBootScreen()` | Show startup screen |
| `displayTemperature()` | Show temperature on OLED |
| `handleButtons()` | Process button inputs |
| `triggerMeasurement()` | Start 5-second scan |
| `savePatientRecord()` | Store in memory |
| `displayPatientHistory()` | Navigate records |
| `alertSystem()` | LED + Buzzer alerts |
| `buzzerBeep()` | Play beep sounds |
| `ledIndicator()` | LED status control |

---

## 5. Button Handling

### Button Debounce Implementation

```cpp
// Button state structure
struct Button {
    uint8_t pin;
    bool pressed;
    unsigned long lastPressTime;
    unsigned long debounceDelay;
    bool longPressActive;
};

// Debounce parameters
#define DEBOUNCE_DELAY_MS      50
#define LONG_PRESS_DELAY_MS    5000    // 5 seconds for trigger
```

### Button State Machine

```
┌─────────────────────────────────────────────────────────────┐
│                    BUTTON STATE MACHINE                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│    IDLE ──[Button Pressed]──► DEBOUNCING                   │
│      ▲                               │                      │
│      │                               ▼                      │
│      │                    ┌─────────────────────┐            │
│      │                    │ Check Debounce     │            │
│      │                    └─────────────────────┘            │
│      │                               │                      │
│      │                    ┌─────────┴─────────┐             │
│      │                    │                   │             │
│      │              [Still bouncing]    [Stable]            │
│      │                    │                   │             │
│      │                    ▼                   ▼             │
│      │              RETURN TO IDLE    BUTTON_PRESSED       │
│      │                                       │              │
│      │                              ┌────────┴────────┐      │
│      │                              │                 │      │
│      │                    [Short Press]      [Long Press]  │
│      │                              │                 │      │
│      │                              ▼                 ▼      │
│      │                      HANDLE_SHORT_PRESS  HANDLE_LONG_PRESS │
│      │                              │                 │      │
│      └──────────────────────────────┴─────────────────┘      │
│                              │                                 │
│                              ▼                                 │
│                          IDLE                                  │
└─────────────────────────────────────────────────────────────┘
```

### Button Handler Code

```cpp
/**
 * Button Handler with Debounce and Long Press
 * Hardware: 3 Push buttons with internal pull-ups
 */

#include <Arduino.h>

// Button configuration
struct ButtonConfig {
    uint8_t pin;
    const char* name;
    unsigned long debounceMs;
    unsigned long longPressMs;
};

ButtonConfig buttons[] = {
    {32, "NEXT",     50, 0},      // Short press only
    {33, "PREV",     50, 0},      // Short press only
    {25, "TRIGGER",  50, 5000}    // Long press 5 seconds
};

// Button states
struct ButtonState {
    bool pressed;
    unsigned long pressStartTime;
    bool longPressTriggered;
    bool shortPressHandled;
};

ButtonState buttonStates[3];

void initButtons() {
    for (int i = 0; i < 3; i++) {
        pinMode(buttons[i].pin, INPUT_PULLUP);
        buttonStates[i].pressed = false;
        buttonStates[i].pressStartTime = 0;
        buttonStates[i].longPressTriggered = false;
        buttonStates[i].shortPressHandled = false;
    }
    Serial.println("Buttons initialized");
}

void handleButtons() {
    unsigned long currentTime = millis();
    
    for (int i = 0; i < 3; i++) {
        bool currentState = (digitalRead(buttons[i].pin) == LOW);
        
        // Button just pressed
        if (currentState && !buttonStates[i].pressed) {
            buttonStates[i].pressed = true;
            buttonStates[i].pressStartTime = currentTime;
            buttonStates[i].longPressTriggered = false;
            buttonStates[i].shortPressHandled = false;
            Serial.printf("Button %s: PRESSED\n", buttons[i].name);
        }
        
        // Button released
        else if (!currentState && buttonStates[i].pressed) {
            buttonStates[i].pressed = false;
            
            // Handle short press if not already handled as long press
            if (!buttonStates[i].longPressTriggered && !buttonStates[i].shortPressHandled) {
                handleShortPress(i);
                buttonStates[i].shortPressHandled = true;
            }
            Serial.printf("Button %s: RELEASED\n", buttons[i].name);
        }
        
        // Button held down - check for long press
        if (buttonStates[i].pressed && buttons[i].longPressMs > 0) {
            unsigned long pressDuration = currentTime - buttonStates[i].pressStartTime;
            
            if (pressDuration >= buttons[i].longPressMs && !buttonStates[i].longPressTriggered) {
                handleLongPress(i);
                buttonStates[i].longPressTriggered = true;
            }
            
            // Optional: Show countdown during long press
            if (pressDuration < buttons[i].longPressMs && !buttonStates[i].longPressTriggered) {
                int remaining = (buttons[i].longPressMs - pressDuration) / 1000 + 1;
                // Update display with countdown if needed
            }
        }
    }
}

void handleShortPress(int buttonIndex) {
    switch (buttonIndex) {
        case 0: // Next Patient
            nextPatient();
            break;
        case 1: // Previous Patient
            previousPatient();
            break;
        case 2: // Trigger - Short press does nothing
            break;
    }
}

void handleLongPress(int buttonIndex) {
    if (buttonIndex == 2) { // Trigger button
        Serial.println("TRIGGER: Long press detected - Starting scan!");
        startTemperatureScan();
    }
}
```

---

## 6. Temperature Measurement

### MLX90614 Reading Code

```cpp
/**
 * Temperature Sensor Module
 * MLX90614 IR Temperature Sensor
 */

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
        
        // Use existing I2C interface
        if (!mlx.begin(MLX90614_I2C_ADDR, &Wire)) {
            Serial.println("Error: Could not find MLX90614!");
            return false;
        }
        
        Serial.println("MLX90614 initialized successfully");
        Serial.printf("Emissivity: %.4f\n", mlx.readEmissivity());
        
        initialized = true;
        return true;
    }
    
    /**
     * Read temperature with averaging
     * @param samples Number of samples to average
     * @return Average temperature in Celsius
     */
    float readTemperature(uint8_t samples = 5) {
        if (!initialized) {
            Serial.println("Error: Sensor not initialized");
            return -999.0;
        }
        
        float sum = 0.0;
        int validCount = 0;
        
        for (uint8_t i = 0; i < samples; i++) {
            float temp = mlx.readObjectTempC();
            
            // Validate reading
            if (!isnan(temp) && temp >= 20.0 && temp <= 45.0) {
                sum += temp;
                validCount++;
                Serial.printf("Sample %d: %.1f°C\n", i + 1, temp);
            }
            delay(50); // Allow sensor to stabilize
        }
        
        if (validCount == 0) {
            Serial.println("Error: No valid temperature readings");
            return -999.0;
        }
        
        float avgTemp = sum / validCount;
        
        // Apply calibration offset if needed
        avgTemp += TEMP_CALIBRATION_OFFSET;
        
        if (!isValidTemperature(avgTemp)) {
            Serial.printf("Invalid temperature: %.2f°C\n", avgTemp);
            return -999.0;
        }
        
        lastTemperature = avgTemp;
        lastReadTime = millis();
        
        Serial.printf("Average: %.1f°C (from %d samples)\n", avgTemp, validCount);
        return avgTemp;
    }
    
    float readAmbientTemperature() {
        if (!initialized) return -999.0;
        return mlx.readAmbientTempC();
    }
    
    bool isValidTemperature(float temp) {
        // Human body temperature range: 25°C to 45°C
        return (temp >= 25.0 && temp <= 45.0);
    }
    
    /**
     * Check if temperature indicates fever
     * @param temp Temperature in Celsius
     * @return true if fever (>= 37.5°C)
     */
    bool isFever(float temp) {
        return temp >= FEVER_THRESHOLD;
    }
    
    /**
     * Get temperature status string
     */
    const char* getStatus(float temp) {
        if (temp < 35.0) return "LOW";
        if (temp < 37.5) return "NORMAL";
        return "FEVER";
    }
    
    float getLastTemperature() { return lastTemperature; }
    bool isInitialized() { return initialized; }
};
```

---

## 7. OLED Display Interface

### Display Format

```
┌────────────────────────────────────┐
│  SMART THERMOMETER                 │
│  ─────────────────────              │
│  Patient ID : 01                   │
│  Temp      : 36.8 °C               │
│  Status    : NORMAL                │
└────────────────────────────────────┘
```

### Display Code

```cpp
/**
 * Display Module
 * SSD1306 128x64 OLED Display
 */

#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "config.h"

class Display {
private:
    Adafruit_SSD1306* display;
    bool initialized;
    
public:
    Display() : display(nullptr), initialized(false) {}
    
    bool begin() {
        Serial.println("Initializing SSD1306 display...");
        
        display = new Adafruit_SSD1306(OLED_WIDTH, OLED_HEIGHT, &Wire, -1);
        
        if (!display->begin(SSD1306_SWITCHCAPVCC, SSD1306_I2C_ADDR, false, false)) {
            Serial.println("Error: SSD1306 allocation failed");
            return false;
        }
        
        display->clearDisplay();
        display->setTextColor(SSD1306_WHITE);
        display->setTextSize(1);
        
        initialized = true;
        Serial.println("SSD1306 initialized");
        return true;
    }
    
    /**
     * Show boot screen
     */
    void displayBootScreen() {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setCursor(15, 15);
        display->println("SMART");
        display->setCursor(15, 35);
        display->println("THERMOMETER");
        display->display();
    }
    
    /**
     * Show ready to scan screen
     */
    void showReadyToScan() {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->println("SMART THERMOMETER");
        display->drawLine(0, 10, 127, 10, SSD1306_WHITE);
        display->setCursor(20, 30);
        display->println("Ready to Scan");
        display->setCursor(10, 50);
        display->println("Hold Scan 5s");
        display->display();
    }
    
    /**
     * Show scanning progress
     */
    void showScanning(int secondsRemaining) {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setCursor(20, 15);
        display->println("SCANNING");
        display->setTextSize(1);
        display->setCursor(25, 45);
        display->printf("Wait %ds...", secondsRemaining);
        display->display();
    }
    
    /**
     * Show temperature result
     */
    void displayTemperature(uint8_t patientId, float temp, const char* status) {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->println("SMART THERMOMETER");
        display->drawLine(0, 10, 127, 10, SSD1306_WHITE);
        
        // Patient ID
        display->setCursor(0, 15);
        display->printf("Patient ID : %02d", patientId);
        
        // Temperature
        display->setCursor(0, 28);
        display->setTextSize(2);
        display->printf("Temp  : %.1f C", temp);
        
        // Status
        display->setTextSize(1);
        display->setCursor(0, 48);
        
        if (strcmp(status, "FEVER") == 0) {
            display->setTextColor(SSD1306_BLACK, SSD1306_WHITE);
            display->print(" Status  : ");
            display->println(status);
        } else {
            display->setTextColor(SSD1306_WHITE);
            display->printf(" Status  : %s", status);
        }
        
        display->display();
    }
    
    /**
     * Show fever alert
     */
    void showFeverAlert(float temp) {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(2);
        display->setTextColor(SSD1306_BLACK, SSD1306_WHITE);
        display->setCursor(20, 25);
        display->println("FEVER");
        display->println("ALERT!");
        display->setTextSize(1);
        display->setTextColor(SSD1306_WHITE, SSD1306_BLACK);
        display->setCursor(30, 50);
        display->printf("%.1f C", temp);
        display->display();
    }
    
    /**
     * Show error message
     */
    void showError(const char* message) {
        if (!initialized) return;
        
        display->clearDisplay();
        display->setTextSize(1);
        display->setCursor(0, 0);
        display->println("ERROR:");
        display->println(message);
        display->display();
    }
};
```

---

## 8. Patient Data Storage

### Data Structure

```cpp
/**
 * Patient Record Structure
 * Stores last 20 patient measurements
 */

#define MAX_RECORDS 20

struct PatientRecord {
    uint8_t patientId;           // 01-99
    float temperature;           // Temperature in Celsius
    char timestamp[20];          // ISO 8601 format
    bool valid;                  // Record validity flag
};

class PatientStorage {
private:
    PatientRecord records[MAX_RECORDS];
    uint8_t currentIndex;
    uint8_t totalRecords;
    uint8_t nextPatientId;
    
public:
    PatientStorage() : currentIndex(0), totalRecords(0), nextPatientId(1) {}
    
    /**
     * Save a new patient record
     */
    void saveRecord(float temperature) {
        // Get current timestamp
        time_t now;
        time(&now);
        struct tm* timeinfo = localtime(&now);
        char timestamp[20];
        strftime(timestamp, sizeof(timestamp), "%Y-%m-%d %H:%M:%S", timeinfo);
        
        // Save to current position
        records[currentIndex].patientId = nextPatientId;
        records[currentIndex].temperature = temperature;
        strcpy(records[currentIndex].timestamp, timestamp);
        records[currentIndex].valid = true;
        
        // Increment index (circular buffer)
        currentIndex = (currentIndex + 1) % MAX_RECORDS;
        
        // Update counters
        if (totalRecords < MAX_RECORDS) {
            totalRecords++;
        }
        
        // Increment patient ID for next record
        nextPatientId = (nextPatientId % 99) + 1;
        
        Serial.printf("Record saved: ID=%02d, Temp=%.1f, Time=%s\n",
            records[currentIndex].patientId, temperature, timestamp);
    }
    
    /**
     * Get record by index (0 = newest)
     */
    PatientRecord* getRecord(uint8_t index) {
        if (index >= totalRecords) return nullptr;
        
        // Calculate actual index (newest first)
        int actualIndex = (currentIndex - 1 - index + MAX_RECORDS) % MAX_RECORDS;
        return &records[actualIndex];
    }
    
    /**
     * Get total record count
     */
    uint8_t getTotalRecords() { return totalRecords; }
    
    /**
     * Get next patient ID
     */
    uint8_t getNextPatientId() { return nextPatientId; }
    
    /**
     * Clear all records
     */
    void clearAll() {
        for (int i = 0; i < MAX_RECORDS; i++) {
            records[i].valid = false;
        }
        currentIndex = 0;
        totalRecords = 0;
        nextPatientId = 1;
    }
};
```

---

## 9. Alert System

### Alert Logic

```
┌─────────────────────────────────────────────────────────────┐
│                      ALERT SYSTEM                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Temperature Reading Complete                               │
│           │                                                │
│           ▼                                                │
│  ┌─────────────────────┐                                    │
│  │ temp >= 37.5°C ?   │                                    │
│  └─────────────────────┘                                    │
│        │            │                                       │
│       YES           NO                                      │
│        │            │                                       │
│        ▼            ▼                                       │
│  ┌──────────┐  ┌──────────┐                                │
│  │  FEVER   │  │  NORMAL  │                                │
│  │  ALERT   │  │  STATUS  │                                │
│  └──────────┘  └──────────┘                                │
│        │            │                                       │
│        ▼            ▼                                       │
│  ┌──────────┐  ┌──────────┐                                │
│  │ LED ON   │  │ LED      │                                │
│  │ steady   │  │ blink    │                                │
│  └──────────┘  └──────────┘                                │
│        │            │                                       │
│        ▼            ▼                                       │
│  ┌──────────┐  ┌──────────┐                                │
│  │ Buzzer   │  │ Buzzer   │                                │
│  │ 3 beeps  │  │ 1 beep   │                                │
│  └──────────┘  └──────────┘                                │
│        │            │                                       │
│        ▼            ▼                                       │
│  ┌──────────┐  ┌──────────┐                                │
│  │ Display  │  │ Display  │                                │
│  │ FEVER    │  │ NORMAL   │                                │
│  │ ALERT    │  │          │                                │
│  └──────────┘  └──────────┘                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Alert Code

```cpp
/**
 * Alert System Module
 * LED and Buzzer indicators
 */

#include "config.h"

class AlertSystem {
private:
    uint8_t ledPin;
    uint8_t buzzerPin;
    
public:
    AlertSystem(uint8_t led = LED_GPIO, uint8_t buzzer = BUZZER_GPIO) 
        : ledPin(led), buzzerPin(buzzer) {}
    
    void begin() {
        pinMode(ledPin, OUTPUT);
        pinMode(buzzerPin, OUTPUT);
        digitalWrite(ledPin, LOW);
        digitalWrite(buzzerPin, LOW);
        Serial.println("Alert system initialized");
    }
    
    /**
     * Play single beep
     */
    void beep(uint16_t duration = 200) {
        digitalWrite(buzzerPin, HIGH);
        delay(duration);
        digitalWrite(buzzerPin, LOW);
    }
    
    /**
     * Play multiple beeps
     */
    void beepMultiple(uint8_t count, uint16_t duration = 200, uint16_t gap = 200) {
        for (uint8_t i = 0; i < count; i++) {
            beep(duration);
            if (i < count - 1) {
                delay(gap);
            }
        }
    }
    
    /**
     * LED steady on
     */
    void ledOn() {
        digitalWrite(ledPin, HIGH);
    }
    
    /**
     * LED off
     */
    void ledOff() {
        digitalWrite(ledPin, LOW);
    }
    
    /**
     * LED blink
     */
    void ledBlink(uint8_t count = 1, uint16_t onTime = 200, uint16_t offTime = 200) {
        for (uint8_t i = 0; i < count; i++) {
            ledOn();
            delay(onTime);
            ledOff();
            if (i < count - 1) {
                delay(offTime);
            }
        }
    }
    
    /**
     * Handle alert based on temperature
     * @param temperature Temperature in Celsius
     */
    void handleAlert(float temperature) {
        if (temperature >= FEVER_THRESHOLD) {
            // FEVER: LED steady ON, 3 buzzer beeps
            ledOn();
            beepMultiple(3, 200, 200);
            Serial.println("ALERT: FEVER DETECTED!");
        } else {
            // NORMAL: LED blink once, 1 beep
            ledBlink(1, 200, 200);
            beep(200);
            Serial.println("Status: NORMAL");
        }
    }
    
    /**
     * Test alert system
     */
    void test() {
        Serial.println("Testing alert system...");
        ledOn();
        delay(500);
        ledOff();
        delay(500);
        ledBlink(3);
        beepMultiple(3);
        Serial.println("Alert test complete");
    }
};
```

---

## 10. Error Handling

### Error Types and Handling

| Error | Detection | Response |
|-------|-----------|----------|
| Sensor not found | I2C scan failure | Display "Sensor Error" |
| Invalid reading | NaN or out of range | Retry up to 3 times |
| Display failure | SSD1306 init fails | Serial only mode |
| Memory overflow | Record buffer full | Wrap around (circular) |

### Error Handling Code

```cpp
/**
 * Error Handling Module
 */

enum ErrorCode {
    ERROR_NONE = 0,
    ERROR_SENSOR_NOT_FOUND,
    ERROR_SENSOR_READ_FAILED,
    ERROR_DISPLAY_NOT_FOUND,
    ERROR_INVALID_TEMP,
    ERROR_WIFI_FAILED,
    ERROR_UPLOAD_FAILED
};

class ErrorHandler {
private:
    ErrorCode lastError;
    uint8_t retryCount;
    static const uint8_t MAX_RETRIES = 3;
    
public:
    ErrorHandler() : lastError(ERROR_NONE), retryCount(0) {}
    
    void setError(ErrorCode code) {
        lastError = code;
        Serial.printf("Error: %d\n", code);
    }
    
    ErrorCode getError() { return lastError; }
    
    void clearError() {
        lastError = ERROR_NONE;
        retryCount = 0;
    }
    
    bool shouldRetry() {
        return retryCount < MAX_RETRIES;
    }
    
    void incrementRetry() {
        retryCount++;
    }
    
    /**
     * Get error message string
     */
    const char* getErrorMessage() {
        switch (lastError) {
            case ERROR_SENSOR_NOT_FOUND: return "Sensor not found";
            case ERROR_SENSOR_READ_FAILED: return "Sensor read failed";
            case ERROR_DISPLAY_NOT_FOUND: return "Display not found";
            case ERROR_INVALID_TEMP: return "Invalid temperature";
            case ERROR_WIFI_FAILED: return "WiFi connection failed";
            case ERROR_UPLOAD_FAILED: return "Upload failed";
            default: return "No error";
        }
    }
};
```

---

## 11. IoT Cloud Monitoring

### Current Architecture

The system currently supports:
- **WiFi upload** to FastAPI backend
- **BLE GATT** for mobile app connectivity

### Cloud Upgrade Suggestions

#### 1. MQTT Integration

```cpp
/**
 * MQTT Cloud Uploader
 * For real-time IoT monitoring
 */

// Add to platformio.ini:
// lib_deps = knolleary/PubSubClient

#include <PubSubClient.h>

class CloudUploader {
private:
    WiFiClient wifiClient;
    PubSubClient mqttClient;
    const char* mqttServer;
    uint16_t mqttPort;
    const char* topic;
    
public:
    CloudUploader(const char* server, uint16_t port, const char* top)
        : mqttServer(server), mqttPort(port), topic(top) {
        mqttClient.setClient(wifiClient);
        mqttClient.setServer(server, port);
    }
    
    bool connect(const char* clientId) {
        if (mqttClient.connect(clientId)) {
            Serial.println("MQTT connected");
            return true;
        }
        return false;
    }
    
    void publish(float temperature, uint8_t patientId) {
        char payload[100];
        snprintf(payload, sizeof(payload),
            "{\"patient_id\":%d,\"temperature\":%.1f,\"timestamp\":\"%s\"}",
            patientId, temperature, getTimestamp().c_str());
        
        mqttClient.publish(topic, payload);
        Serial.printf("MQTT published: %s\n", payload);
    }
};
```

#### 2. AWS IoT Core

```cpp
// For enterprise cloud:
#include <AWS_IOT.h>

class AWSUploader {
private:
    AWS_IOT aws;
    
public:
    bool begin() {
        return (aws.connect(HOST_ADDRESS, CLIENT_ID) == 0);
    }
    
    void publish(const char* jsonPayload) {
        aws.publish(TOPIC_NAME, jsonPayload);
    }
};
```

#### 3. Firebase Realtime Database

```cpp
// For simple real-time sync:
#include <Firebase_ESP_Client.h>

class FirebaseUploader {
private:
    FirebaseData fbdo;
    
public:
    bool begin(const char* apiKey, const char* dbUrl) {
        Firebase.begin(apiKey, dbUrl);
        return Firebase.ready();
    }
    
    void pushTemperature(float temp, uint8_t id) {
        String path = "/readings/" + String(id);
        Firebase.RTDB.setFloat(&fbdo, path.c_str(), temp);
    }
};
```

---

## 12. Commercial Conversion

### Recommendations for Production

#### Hardware Upgrades
1. **Medical-grade sensors** - Use calibrated MLX90614-DCI with higher accuracy
2. **EMI filtering** - Add EMI suppression capacitors
3. **Power filtering** - Add LC filters for clean power
4. **Enclosure** - Design ergonomic pistol-grip housing
5. **Battery** - Add LiPo battery with charging circuit

#### Regulatory Compliance
```
┌─────────────────────────────────────────────────────────────┐
│                  REGULATORY REQUIREMENTS                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  FDA (USA)          │  CE (Europe)    │  ISO               │
│  ─────────────      │  ────────────   │  ──────            │
│  • 510(k) clearance │  • EN 60601-1   │  • 13485           │
│  • IEC 62366        │  • EN 60601-1-2 │  • 14971           │
│  • ISO 13485        │  • EMC testing  │  • 62304           │
│  • Quality system   │                 │                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Additional Features for Commercial Version
1. **Calibration certificate** - Each unit calibrated
2. **Ambient temperature compensation** - Improve accuracy
3. **Distance sensor** - Ensure correct measurement distance
4. **Battery level indicator** - Show battery status
5. **Multi-language support** - UI in multiple languages
6. **Data export** - USB/QR code for records
7. **Audit trail** - Compliant logging

---

## 13. Power Optimization

### Current Consumption

| Mode | Current | Duration |
|------|---------|----------|
| Active (WiFi on) | ~150mA | Continuous |
| Active (BLE only) | ~80mA | Continuous |
| Deep Sleep | ~10µA | When idle |

### Power Optimization Strategies

```cpp
/**
 * Power Management Module
 */

// Enable power saving
#include "esp_wifi.h"
#include "esp_sleep.h"

class PowerManager {
public:
    /**
     * Enable WiFi power save mode
     */
    static void enableWiFiPowerSave() {
        esp_wifi_set_ps(WIFI_PS_MIN_MODEM);
    }
    
    /**
     * Disable WiFi to save power
     */
    static void disableWiFi() {
        esp_wifi_stop();
    }
    
    /**
     * Enable light sleep
     */
    static void enableLightSleep() {
        esp_sleep_enable_timer_wakeup(1000000); // 1 second
        esp_light_sleep_start();
    }
    
    /**
     * Deep sleep (for battery-powered version)
     */
    static void enterDeepSleep(uint64_t sleepTimeUs) {
        esp_sleep_enable_timer_wakeup(sleepTimeUs);
        esp_deep_sleep_start();
    }
    
    /**
     * Optimize CPU frequency
     */
    static void setCPUFrequency(uint32_t freq) {
        setCpuFrequencyMhz(freq); // 240, 160, 80 MHz
    }
};

// Usage in main loop:
// If no button pressed for 30 seconds, reduce power
// PowerManager::setCPUFrequency(80);
```

### Battery Selection

| Battery Type | Capacity | Estimated Life |
|--------------|----------|----------------|
| LiPo 1500mAh | 1500mAh | ~10 hours active |
| LiPo 3000mAh | 3000mAh | ~20 hours active |
| 2x AA Alkaline | ~2000mAh | ~13 hours active |

---

## 14. Build & Upload

### PlatformIO Commands

```bash
# Build the project
pio run

# Upload to ESP32
pio run --target upload

# Monitor serial output
pio device monitor

# Build in debug mode
pio run --environment esp32dev --verbose
```

### Serial Output Example

```
========================================
ESP32 Body Temperature Monitor
========================================
I2C: SDA=21, SCL=22, Freq=400000
I2C: Found device at 0x3C
I2C: Found device at 0x5A
MLX90614 initialized successfully
Emissivity: 1.0000
SSD1306 initialized successfully
Buttons initialized
WiFi connected: 192.168.1.100
NTP time synchronized
Current time: 2024-01-15 10:30:00
BLE advertising started
System initialization complete
========================================

Button TRIGGER: PRESSED
Button TRIGGER: Long press detected - Starting scan!
Scanning... Wait 5s...
Scanning... Wait 4s...
Scanning... Wait 3s...
Scanning... Wait 2s...
Scanning... Wait 1s...
Sample 1: 36.5°C
Sample 2: 36.6°C
Sample 3: 36.7°C
Sample 4: 36.6°C
Sample 5: 36.7°C
Average: 36.6°C (from 5 samples)
Record saved: ID=01, Temp=36.6, Time=2024-01-15 10:30:15
Status: NORMAL
LED blink, 1 beep
```

---

## Appendix: Configuration Constants

```cpp
// config.h - Key constants

// I2C
#define I2C_SDA 21
#define I2C_SCL 22
#define I2C_FREQ 400000

// Sensor
#define MLX90614_I2C_ADDR 0x5A
#define TEMP_CALIBRATION_OFFSET 0.0  // Adjust if needed

// Display
#define SSD1306_I2C_ADDR 0x3C
#define OLED_WIDTH 128
#define OLED_HEIGHT 64

// GPIO
#define BUTTON_NEXT GPIO 32
#define BUTTON_PREV GPIO 33
#define BUTTON_TRIGGER GPIO 25
#define LED_GPIO GPIO 26
#define BUZZER_GPIO GPIO 27

// Timing
#define TRIGGER_HOLD_MS 5000      // 5 seconds
#define DEBOUNCE_MS 50
#define TEMP_SAMPLES 5
#define TEMP_READ_DELAY_MS 50

// Thresholds
#define FEVER_THRESHOLD 37.5      // Celsius
#define NORMAL_MAX 37.4
#define MIN_VALID_TEMP 25.0
#define MAX_VALID_TEMP 45.0

// Storage
#define MAX_PATIENT_RECORDS 20
```

---

*Document Version: 1.0*
*Created for: Smart Contactless Thermometer Gun Prototype*
*Platform: ESP32 / PlatformIO*

---

## 15. React Dashboard Design System (Version 2.0)

The IoT Body Temperature Monitoring Platform now includes a comprehensive React Design System for the dashboard interface.

### Design System Architecture

The design system is organized into 6 core engines located in `dashboard/react_iot_dashboard/src/styles/design-system/`:

#### 1. Typography Engine (typography.js)
Defines consistent typography across the dashboard with multiple font families:

| Font Family | Usage |
|------------|-------|
| Inter | Primary UI text |
| Orbitron | Display/Headers |
| Space Grotesk | Body text |

#### 2. Color Engine (colors.js)
Centralized semantic color palette:

| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary | #00d4ff | Main actions, highlights |
| Secondary | #7c4dff | Secondary actions |
| Success | #00e676 | Normal temperature |
| Warning | #ffab00 | Elevated temperature |
| Error | #ff1744 | Fever alert |

#### 3. Spacing Engine (spacing.js)
Consistent spacing scale based on 4px base unit:

```javascript
xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, xxl: 48px
```

#### 4. Component Library (components.js)
Pre-styled Material UI components:
- MuiButton
- MuiCard
- MuiTextField
- MuiChip
- MuiDialog
- And more...

#### 5. Layout System (layout.js)
Responsive grid configuration:

| Breakpoint | Width |
|------------|-------|
| xs | 0px |
| sm | 600px |
| md | 900px |
| lg | 1200px |
| xl | 1536px |

#### 6. UI Consistency Checker (validator.js)
Runtime validation functions:
- `validateTypography()` - Ensures font consistency
- `validateColors()` - Checks color palette usage
- `validateSpacing()` - Validates spacing scale
- `validateComponent()` - Component-specific validation

### New Dashboard Components

#### FuturisticBackground.js
- Canvas-based multi-layer animation
- Particle system with 50+ particles
- Radial gradient effects
- Responsive resize handling
- 60fps animation performance

#### GlassCard.js
- Glassmorphism visual effect
- Theme variants: default, primary, success, warning, error, info
- Configurable blur (10-25px)
- Animated border gradients
- Semi-transparent backgrounds

### Patient Management System

The dashboard now supports full patient management:

| Feature | Description |
|---------|-------------|
| Patient List | Grid view of all patients |
| Patient Card | Detailed view with temperature history |
| Temperature Tracking | Real-time monitoring per patient |
| Add/Edit/Delete | Full CRUD operations |
| Toggle View | Switch between dashboard and patients |

### Enhanced UI Features

1. **Temperature Gauge** - Animated circular gauge with real-time updates
2. **Live Chart** - Recharts-based temperature history visualization
3. **AI Status Panel** - Animated AI processing status
4. **Activity Feed** - Real-time system events
5. **Notification Bell** - Alert notifications with badge count
6. **Alert Panel** - Fever warnings and system alerts

### Technology Stack (Dashboard)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "@mui/material": "^5.14.5",
    "@emotion/react": "^11.11.1",
    "framer-motion": "^10.16.2",
    "recharts": "^2.8.0"
  }
}
```

### Project Structure

```
dashboard/react_iot_dashboard/src/
├── components/
│   ├── FuturisticBackground.js   # NEW: Animated background
│   ├── GlassCard.js              # NEW: Glassmorphism cards
│   ├── PatientCard.js
│   ├── TemperatureGauge.js
│   ├── LiveChart.js
│   └── ... (12+ components)
├── patients/                      # NEW: Patient management
│   ├── index.js
│   ├── PatientCard.js
│   └── PatientList.js
├── styles/
│   └── design-system/            # NEW: Design System
│       ├── typography.js
│       ├── colors.js
│       ├── spacing.js
│       ├── components.js
│       ├── layout.js
│       ├── validator.js
│       └── index.js
└── pages/
    └── Dashboard.js
```

### Integration with Thermometer Gun

The React dashboard connects to the ESP32 thermometer gun via:

1. **BLE Communication** - Python BLE SDK receives data from ESP32
2. **FastAPI Backend** - Temperature data uploaded to backend
3. **REST API** - React dashboard fetches real-time data
4. **WebSocket Ready** - Architecture supports real-time updates

### Future Enhancements

1. **WebSocket Integration** - Real-time temperature streaming
2. **PWA Support** - Offline capability
3. **Dark/Light Theme** - Theme toggle
4. **Multi-language** - i18n support
5. **Data Export** - CSV/PDF export

---

## 16. PlatformIO Migration (Version 3.0 - March 2026)

### Migration Overview

The firmware has been completely migrated from MicroPython to Arduino framework using PlatformIO, providing better performance, debugging capabilities, and professional development workflow.

### PlatformIO Configuration

```ini
; platformio.ini
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = 115200
upload_speed = 921600
build_type = debug
debug_tool = esp-prog

lib_deps =
    adafruit/Adafruit MLX90614 Library@^2.1.4
    adafruit/Adafruit SSD1306@^2.5.1
    adafruit/Adafruit GFX Library@^1.11.9
    h2zero/NimBLE-Arduino@^1.4.1
    bblanchon/ArduinoJson@^6.21.0

board_build.partitions = huge_app.csv
board_build.flash_mode = dio

build_flags =
    -DCORE_DEBUG_LEVEL=3
```

### Key Changes from MicroPython

| Feature | MicroPython (Old) | Arduino/PlatformIO (New) |
|---------|------------------|------------------------|
| Language | Python | C++ |
| Performance | Interpreted | Compiled |
| Debugging | Limited | Full GDB debugging |
| Memory | Higher usage | Optimized |
| Libraries | micropython-* | Arduino libraries |
| Build | ampy/soft reset | pio run |

### Build Commands

```bash
# Build firmware
pio run

# Upload to ESP32
pio run --target upload

# Monitor serial output
pio device monitor

# Build with verbose output
pio run --verbose

# Clean and rebuild
pio run --target clean
pio run
```

### Memory Usage

| Resource | Usage |
|----------|-------|
| RAM | 17.0% (55,584 / 327,680 bytes) |
| Flash | 39.0% (1,227,301 / 3,145,728 bytes) |

### ESP32 Device Info

```
Chip: ESP32-D0WD-V3 (revision v3.1)
Features: WiFi, BT, Dual Core, 240MHz
Crystal: 40MHz
MAC: d4:e9:f4:c3:31:3c
Flash Size: 4MB
```

---

## 17. Python SDK (temperature_monitor_sdk)

### Overview

A professional Python SDK for interacting with the temperature monitoring system, available as a PyPI package.

### SDK Features

| Module | Description |
|--------|-------------|
| ble_client.py | BLE communication with ESP32 |
| cloud_uploader.py | Upload data to FastAPI backend |
| device_scanner.py | Discover BLE devices |
| device.py | Device management |
| temperature_reader.py | Temperature data parsing |
| json_formatter.py | JSON formatting utilities |

### Installation

```bash
cd sdk/temperature_monitor_sdk
pip install -e .
```

### Usage Example

```python
from temperature_monitor_sdk import TemperatureMonitor

# Initialize monitor
monitor = TemperatureMonitor()

# Scan for devices
devices = monitor.scan_devices()

# Connect and read temperature
temperature = monitor.read_temperature(device_address)

# Upload to cloud
monitor.upload_reading(temperature, patient_id="001")
```

### SDK Scripts

| Script | Purpose |
|--------|---------|
| build_all.py | Build all firmware variants |
| deploy.py | Deploy firmware to devices |
| flash_firmware.py | Flash firmware via USB |

---

## 18. WebSocket Integration

### Real-Time Data Streaming

The dashboard now supports WebSocket connections for real-time temperature updates.

### WebSocket Service

Location: `dashboard/react_iot_dashboard/src/services/websocket.js`

```javascript
// WebSocket connection
const ws = new WebSocket('ws://localhost:8000/ws');

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    updateTemperature(data.temperature);
};
```

### Backend WebSocket Endpoint

```python
# FastAPI WebSocket
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        # Process and broadcast
```

---

## 19. System Integration Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    IoT Body Temperature Monitoring                   │
│                           Platform v3.0                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────┐    BLE    ┌─────────────┐    HTTP    ┌──────────┐ │
│  │  ESP32      │ ────────► │  Python SDK │ ─────────► │ FastAPI  │ │
│  │  Firmware   │           │ (PlatformIO)│           │ Backend  │ │
│  │  (Arduino)   │           │             │           │          │ │
│  └─────────────┘           └─────────────┘           └────┬─────┘ │
│       │                                                   │        │
│       │                                                 │         │
│  ┌────┴────┐                                    ┌──────┴──────┐  │
│  │MLX90614 │                                    │ PostgreSQL  │  │
│  │ Sensor  │                                    │ Database   │  │
│  └─────────┘                                    └────────────┘  │
│                                                               │
│  ┌─────────┐                                    ┌────────────┐ │
│  │ SSD1306 │                                    │   React    │ │
│  │ Display │                                    │ Dashboard  │ │
│  └─────────┘                                    └────────────┘ │
│                                                              │
│                                             ┌────────────────┴──┐
│                                             │  WebSocket        │
│                                             │  Real-time Updates│
│                                             └───────────────────┘
└─────────────────────────────────────────────────────────────────────┘
```

---

## 20. Quick Start (v3.0)

### Step 1: Build & Upload Firmware

```bash
# Navigate to firmware directory
cd firmware/platformio

# Install dependencies (automatic with PlatformIO)
pio run

# Upload to ESP32
pio run --target upload

# Monitor serial output
pio device monitor
```

### Step 2: Install Python SDK

```bash
cd sdk/temperature_monitor_sdk
pip install -e .
```

### Step 3: Run Backend

```bash
cd backend/fastapi_server
pip install -r requirements.txt
uvicorn main:app --reload
```

### Step 4: Run Dashboard

```bash
cd dashboard/react_iot_dashboard
npm install
npm start
```

---

## 22. Libraries Used in Development

This section lists all libraries and dependencies used across the project components.

### 1. Firmware (PlatformIO/ESP32)

| Library | Version | Purpose |
|---------|---------|---------|
| [Adafruit MLX90614 Library](https://github.com/adafruit/Adafruit_MLX90614) | ^2.1.4 | IR Temperature sensor driver |
| [Adafruit SSD1306](https://github.com/adafruit/Adafruit_SSD1306) | ^2.5.1 | OLED display driver |
| [Adafruit GFX Library](https://github.com/adafruit/Adafruit_GFX_Library) | ^1.11.9 | Graphics library for displays |
| [NimBLE-Arduino](https://github.com/h2zero/NimBLE-Arduino) | ^1.4.1 | BLE/GATT server |
| [ArduinoJson](https://github.com/bblanchon/ArduinoJson) | ^6.21.0 | JSON serialization |

**Build Tool:** PlatformIO 6.1+
**Board:** ESP32 Dev Module
**Framework:** Arduino

### 2. Backend (FastAPI)

| Library | Version | Purpose |
|---------|---------|---------|
| [FastAPI](https://fastapi.tiangolo.com/) | >=0.100.0 | Web framework |
| [Uvicorn](https://www.uvicorn.org/) | >=0.23.0 | ASGI server |
| [PyMongo](https://pymongo.readthedocs.io/) | >=4.0.0 | MongoDB driver |
| [Motor](https://motor.readthedocs.io/) | >=3.3.0 | Async MongoDB driver |
| [SQLAlchemy](https://www.sqlalchemy.org/) | >=2.0.0 | ORM (compatibility) |
| [Pydantic](https://docs.pydantic.dev/) | >=2.0.0 | Data validation |
| [pydantic-settings](https://pydantic-docs.helpmanual.io/) | >=2.0.0 | Settings management |
| [python-dotenv](https://pypi.org/project/python-dotenv/) | >=1.0.0 | Environment variables |
| [fastapi-cors](https://pypi.org/project/fastapi-cors/) | >=0.0.1 | CORS support |

### 3. Dashboard (React)

| Library | Version | Purpose |
|---------|---------|---------|
| [React](https://react.dev/) | ^18.2.0 | UI framework |
| [Material UI](https://mui.com/) | ^5.14.5 | UI component library |
| [@emotion/react](https://emotion.sh/) | ^11.11.1 | CSS-in-JS styling |
| [Framer Motion](https://www.framer.com/motion/) | ^10.16.2 | Animations |
| [Recharts](https://recharts.org/) | ^2.8.0 | Charts and graphs |
| [React Scripts](https://github.com/facebook/create-react-app) | 5.0.1 | Build tooling |

### 4. Python BLE SDK

| Library | Version | Purpose |
|---------|---------|---------|
| [Bleak](https://bleak.readthedocs.io/) | >=0.20.0 | BLE client |
| [Requests](https://docs.python-requests.org/) | >=2.28.0 | HTTP client |
| [typing-extensions](https://typing-extensions.readthedocs.io/) | >=4.0.0 | Type hints |

### 5. Temperature Monitor SDK (PyPI)

| Library | Version | Purpose |
|---------|---------|---------|
| [Bleak](https://bleak.readthedocs.io/) | >=0.20.0 | BLE client |
| [Requests](https://docs.python-requests.org/) | >=2.31.0 | HTTP client |
| [PyMongo](https://pymongo.readthedocs.io/) | >=4.3.0 | MongoDB driver |
| [Pydantic](https://docs.pydantic.dev/) | >=2.0.0 | Data validation |
| [asyncio-mqtt](https://github.com/sbtinstruments/asyncio-mqtt) | >=0.16.0 | MQTT client |
| [pyserial](https://pyserial.readthedocs.io/) | >=3.5 | Serial communication |
| [orjson](https://github.com/ijl/orjson) | >=3.9.0 | Fast JSON |
| [python-dateutil](https://dateutil.readthedocs.io/) | >=2.8.0 | DateTime handling |
| [colorlog](https://pypi.org/project/colorlog/) | >=6.7.0 | Colored logging |

---

## 23. Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Initial | MicroPython firmware, basic BLE |
| 2.0 | Later | React Dashboard, Design System |
| 3.0 | March 2026 | PlatformIO, Python SDK, WebSocket |

---

*Document Version: 3.1*
*Updated: March 2026 - Added Libraries Section*
*Platform: ESP32 / PlatformIO / React / Python*
