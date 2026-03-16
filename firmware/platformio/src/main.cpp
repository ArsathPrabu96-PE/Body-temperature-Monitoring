/**
 * ESP32 Body Temperature Monitor
 * Main Application - C++ / PlatformIO
 */

#include <Arduino.h>
#include <Wire.h>
#include <time.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "../include/config.h"

// Include custom library headers
#include "sensor.h"
#include "display.h"
#include "ble_server.h"

// Global objects
TemperatureSensor tempSensor;
Display oledDisplay;

// Patient data
struct PatientData {
    String name;
    int age;
    String gender;
    String device_id;  // Each patient has their own device_id
    float temperature = 0.0;  // Stored temperature for this patient
    bool hasTemperature = false;  // Whether temperature has been measured
    unsigned long lastMeasurement = 0;  // When temperature was last measured
};

// Current patient being monitored (single patient view)
static PatientData patient;
static String currentPatientDeviceId = "";  // Device ID of current patient

// Multiple patients support
static std::vector<PatientData> patients;
static int currentPatientIndex = 0;
static bool patientsLoaded = false;

// Auto-rotation for OLED display - DISABLED - use manual buttons instead
static bool autoRotateEnabled = false;
static unsigned long lastPatientRotate = 0;
static const unsigned long PATIENT_ROTATE_INTERVAL = 5000; // 5 seconds per patient (not used when disabled)

// Per-patient temperature storage
static float currentPatientTemp = 0.0;
static bool hasCurrentTemp = false;

// Button pressed flag - prevents display overwrite for 3 seconds after button press
static unsigned long lastButtonPressTime = 0;
static const unsigned long BUTTON_DISPLAY_HOLD_TIME = 3000; // 3 seconds

// Button state - simplified
static bool button4Pressed = false;
static unsigned long button4LastPress = 0;
static bool button2Pressed = false;
static unsigned long button2LastPress = 0;
static bool button5Pressed = false;
static unsigned long button5LastPress = 0;
static bool button16Pressed = false;  // Refresh button
static unsigned long button16LastPress = 0;
#define BUTTON_COOLDOWN 300  // 300ms cooldown between button presses

// Temperature sensing state
static bool isSensing = false;
static unsigned long sensingStartTime = 0;
static float temperatureReadings[10];  // Store up to 10 readings in 5 seconds
static int readingCount = 0;
static bool sensingComplete = false;  // For remote API
static float lastMeasuredTemp = 0.0;  // For remote API
static unsigned long lastMeasurementTime = 0;  // For remote API

// Memory management - local buffer for temperature data
struct BufferedReading {
    String device_id;
    String patient_name;
    int patient_age;
    String patient_gender;
    float temperature;
    String unit;
    String timestamp;
    unsigned long stored_at;
};

static BufferedReading tempBuffer[MAX_BUFFERED_READINGS];
static int bufferCount = 0;
static bool lowMemoryMode = false;

// Memory monitoring
static unsigned long lastMemoryCheck = 0;
static const unsigned long MEMORY_CHECK_INTERVAL = 5000; // Check every 5 seconds

// Timing
static unsigned long lastTempRead = 0;
static unsigned long lastDisplayUpdate = 0;
static unsigned long lastWiFiReconnectAttempt = 0;
static unsigned long lastPatientFetch = 0;
static unsigned long lastWiFiCheck = 0;
static bool wifiConnected = false;
static bool patientFetched = false;
static bool systemReady = false;

// Button recently pressed flag - global for loop() to prevent auto-refresh overwriting button selection
static bool buttonRecentlyPressed = false;

// Live temperature display mode - show temperature continuously on OLED
static bool liveDisplayMode = true;

// Forward declarations
bool initNTP();
bool tryWiFiReconnect();
void scanWiFiNetworks();
bool fetchPatientFromBackend(const String& deviceId, String& name, int& age, String& gender);
bool fetchAllPatientsFromBackend(std::vector<PatientData>& patientsList);

// Memory management function declarations
uint32_t getFreeHeap();
bool isLowMemory();
void printMemoryStatus();
void addToBuffer(const String& deviceId, const String& name, int age, const String& gender, 
                 float temperature, const String& unit, const String& timestamp);
bool uploadToMongoDB(const String& deviceId, const String& name, int age, const String& gender, 
                      float temperature, const String& unit, const String& timestamp);
void flushBuffer();
void checkMemoryAndBuffer();

// Display rotation for sequential info
static int displayState = 0; // 0: name, 1: temperature, 2: pairing status
static unsigned long lastDisplayStateChange = 0;
static const unsigned long DISPLAY_STATE_INTERVAL = 3000; // 3 seconds per state

/**
 * Initialize I2C bus (only if not already initialized)
 */
void initI2C() {
    Serial.println("Initializing I2C...");
    // Only begin if not already started
    Wire.begin(I2C_SDA, I2C_SCL);
    // Set clock to 100kHz for sensor compatibility (MLX90614 works at 100kHz)
    Wire.setClock(100000);
    Serial.printf("I2C: SDA=%d, SCL=%d, Freq=100kHz\n", I2C_SDA, I2C_SCL);
}

/**
 * Scan I2C devices
 */
void scanI2CDevices() {
    Serial.println("Scanning I2C devices...");
    byte count = 0;
    
    for (byte address = 1; address < 127; address++) {
        Wire.beginTransmission(address);
        if (Wire.endTransmission() == 0) {
            Serial.printf("I2C: Found device at 0x%02X\n", address);
            count++;
        }
    }
    
    Serial.printf("I2C: Found %d device(s)\n", count);
}

/**
 * Initialize buttons
 */
void initButton() {
    // Enable internal pull-up resistors
    pinMode(BUTTON_GPIO, INPUT_PULLUP);    // Next patient button (GPIO 4)
    pinMode(SENSOR_BUTTON_GPIO, INPUT_PULLUP);  // Temperature trigger button (GPIO 14) - PRESS & HOLD
    pinMode(PREV_BUTTON_GPIO, INPUT_PULLUP);   // Previous patient button (GPIO 5)
    pinMode(REFRESH_BUTTON_GPIO, INPUT_PULLUP);   // Refresh patient list button (GPIO 16)
    
    // Add a small delay for button pins to stabilize
    delay(10);
    
    Serial.printf("Buttons: GPIO%d (next), GPIO%d (sensor), GPIO%d (prev), GPIO%d (refresh)\n", 
        BUTTON_GPIO, SENSOR_BUTTON_GPIO, PREV_BUTTON_GPIO, REFRESH_BUTTON_GPIO);
    
    // Debug: Print initial button states
    Serial.printf("Initial button states - GPIO%d: %d, GPIO%d: %d, GPIO%d: %d, GPIO%d: %d\n",
        BUTTON_GPIO, digitalRead(BUTTON_GPIO),
        SENSOR_BUTTON_GPIO, digitalRead(SENSOR_BUTTON_GPIO),
        PREV_BUTTON_GPIO, digitalRead(PREV_BUTTON_GPIO),
        REFRESH_BUTTON_GPIO, digitalRead(REFRESH_BUTTON_GPIO));
    
    // Test LED and buzzer to verify they work
    Serial.println("Testing LED and buzzer...");
    digitalWrite(LED_GPIO, HIGH);
    digitalWrite(BUZZER_GPIO, HIGH);
    delay(100);
    digitalWrite(LED_GPIO, LOW);
    digitalWrite(BUZZER_GPIO, LOW);
    Serial.println("LED and buzzer test complete");
}

/**
 * Initialize LED
 */
void initLED() {
    pinMode(LED_GPIO, OUTPUT);
    digitalWrite(LED_GPIO, LOW);
    Serial.printf("LED: GPIO%d configured\n", LED_GPIO);
    
    // Initialize fever LED (GPIO 15) - OFF by default
    pinMode(FEVER_LED_GPIO, OUTPUT);
    digitalWrite(FEVER_LED_GPIO, LOW);
    Serial.printf("Fever LED: GPIO%d configured (OFF for idle)\n", FEVER_LED_GPIO);
    
    // Initialize buzzer (GPIO 12) - OFF by default
    pinMode(BUZZER_GPIO, OUTPUT);
    digitalWrite(BUZZER_GPIO, LOW);
    Serial.printf("Buzzer: GPIO%d configured\n", BUZZER_GPIO);
    
    // Test LEDs and buzzer on startup
    Serial.println("Testing LEDs and buzzer...");
    digitalWrite(LED_GPIO, HIGH);  // Main LED on
    digitalWrite(FEVER_LED_GPIO, HIGH);  // Fever LED on
    delay(200);
    digitalWrite(LED_GPIO, LOW);  // Main LED off
    digitalWrite(FEVER_LED_GPIO, LOW);  // Fever LED off
    digitalWrite(BUZZER_GPIO, HIGH);  // Buzzer on
    delay(200);
    digitalWrite(BUZZER_GPIO, LOW);  // Buzzer off
    Serial.println("LED and buzzer test complete");
}

/**
 * Play beep sound on buzzer
 */
void playBeep() {
    digitalWrite(BUZZER_GPIO, HIGH);
    delay(200);  // 200ms beep
    digitalWrite(BUZZER_GPIO, LOW);
    Serial.println("Buzzer: Beep played");
}

// WiFi event handler
void WiFiEvent(WiFiEvent_t event) {
    switch(event) {
        case ARDUINO_EVENT_WIFI_STA_START:
            Serial.println("WiFi: Station started");
            break;
        case ARDUINO_EVENT_WIFI_STA_CONNECTED:
            Serial.println("WiFi: Connected to AP");
            break;
        case ARDUINO_EVENT_WIFI_STA_GOT_IP:
            Serial.printf("WiFi: Got IP: %s\n", WiFi.localIP().toString().c_str());
            wifiConnected = true;
            break;
        case ARDUINO_EVENT_WIFI_STA_DISCONNECTED:
            Serial.println("WiFi: Disconnected from AP");
            wifiConnected = false;
            break;
        default:
            break;
    }
}

/**
 * Scan for available WiFi networks (diagnostic)
 */
void scanWiFiNetworks() {
    Serial.println("Scanning for WiFi networks...");
    int n = WiFi.scanNetworks();
    Serial.printf("Found %d networks:\n", n);
    
    for (int i = 0; i < n; i++) {
        Serial.printf("  %d: %s (Signal: %d dBm)\n", 
            i + 1, 
            WiFi.SSID(i).c_str(), 
            WiFi.RSSI(i));
    }
    
    if (n == 0) {
        Serial.println("No networks found!");
    }
}

/**
 * Connect to WiFi
 */
bool initWiFi() {
    Serial.println("Connecting to WiFi...");
    
    // First, scan for networks to verify WiFi hardware is working
    int scanResult = WiFi.scanNetworks();
    if (scanResult == 0) {
        Serial.println("No WiFi networks found!");
    } else {
        Serial.printf("Found %d WiFi networks\n", scanResult);
        // Print signal strength of each network
        for (int i = 0; i < scanResult; i++) {
            Serial.printf("  %s (RSSI: %d dBm, Channel: %d)\n", 
                WiFi.SSID(i).c_str(), 
                WiFi.RSSI(i),
                WiFi.channel(i));
        }
    }
    
    // Find our target network and get its channel
    int targetChannel = WIFI_CHANNEL;  // Default from config
    bool foundNetwork = false;
    
    for (int i = 0; i < scanResult; i++) {
        if (WiFi.SSID(i) == WIFI_SSID) {
            Serial.printf("Found target network '%s' on channel %d\n", WIFI_SSID, WiFi.channel(i));
            targetChannel = WiFi.channel(i);
            foundNetwork = true;
            break;
        }
    }
    
    if (!foundNetwork && scanResult > 0) {
        Serial.printf("WARNING: Network '%s' not found in scan results!\n", WIFI_SSID);
        Serial.println("Possible issues:");
        Serial.println("  - Network is hidden (not broadcast)");
        Serial.println("  - Wrong SSID name");
        Serial.println("  - Network is on 5GHz (ESP32 only supports 2.4GHz)");
    }
    
    WiFi.scanDelete();
    
    // Register WiFi event handler
    WiFi.onEvent(WiFiEvent);
    
    // Configure WiFi mode
    WiFi.mode(WIFI_STA);
    
    // Disable WiFi power saving for more reliable connection
    WiFi.setSleep(false);
    
    // Set auto reconnect
    WiFi.setAutoReconnect(true);
    WiFi.persistent(false);
    
    // Set hostname
    WiFi.setHostname("ESP32_TEMP_MONITOR");
    
    // Print connection attempt info
    Serial.printf("Attempting to connect to: %s (channel: %d)\n", WIFI_SSID, targetChannel);
    
    // Begin WiFi connection with specific channel if known
    if (targetChannel > 0 && targetChannel <= 13) {
        WiFi.begin(WIFI_SSID, WIFI_PASSWORD, targetChannel);
    } else {
        WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    }
    
    // Wait for connection with more attempts
    int attempts = 0;
    int maxAttempts = 60;  // 30 seconds total
    
    while (WiFi.status() != WL_CONNECTED && attempts < maxAttempts) {
        delay(500);
        Serial.print(".");
        attempts++;
    }
    
    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("");
        Serial.printf("WiFi connected: %s\n", WiFi.localIP().toString().c_str());
        Serial.printf("Signal strength (RSSI): %d dBm\n", WiFi.RSSI());
        Serial.printf("Gateway: %s\n", WiFi.gatewayIP().toString().c_str());
        Serial.printf("DNS: %s\n", WiFi.dnsIP().toString().c_str());
        wifiConnected = true;
        return true;
    } else {
        Serial.println("");
        Serial.printf("WiFi connection failed. Status: %d\n", WiFi.status());
        
        // Print detailed status info
        switch(WiFi.status()) {
            case WL_IDLE_STATUS:
                Serial.println("Status: WiFi IDLE - changing state");
                break;
            case WL_NO_SSID_AVAIL:
                Serial.println("Status: NO SSID AVAILABLE - check SSID name");
                Serial.printf("Looking for: %s\n", WIFI_SSID);
                Serial.println("NOTE: ESP32 only supports 2.4GHz WiFi!");
                Serial.println("If using phone hotspot, ensure it's set to 2.4GHz band");
                break;
            case WL_SCAN_COMPLETED:
                Serial.println("Status: Scan completed");
                break;
            case WL_CONNECT_FAILED:
                Serial.println("Status: CONNECT FAILED - check password");
                Serial.println("Password in config: " WIFI_PASSWORD);
                break;
            case WL_CONNECTION_LOST:
                Serial.println("Status: Connection lost");
                break;
            case WL_DISCONNECTED:
                Serial.println("Status: Disconnected - trying to reconnect");
                break;
            default:
                Serial.printf("Status unknown: %d\n", WiFi.status());
        }
        
        wifiConnected = false;
        return false;
    }
}

/**
 * Attempt WiFi reconnection with improved logic
 */
bool tryWiFiReconnect() {
    // Check if already connected
    if (WiFi.status() == WL_CONNECTED) {
        wifiConnected = true;
        return true;
    }
    
    Serial.println("Attempting WiFi reconnection...");
    
    // Disconnect first to clear any stale state
    WiFi.disconnect();
    delay(100);
    
    // Set WiFi to station mode
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    
    // Begin connection
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    
    // Wait for connection with more attempts
    int attempts = 0;
    int maxAttempts = 40;  // Increased retry attempts
    
    while (WiFi.status() != WL_CONNECTED && attempts < maxAttempts) {
        delay(500);
        Serial.print(".");
        attempts++;
    }
    
    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("");
        Serial.printf("WiFi reconnected: %s\n", WiFi.localIP().toString().c_str());
        Serial.printf("Signal strength (RSSI): %d dBm\n", WiFi.RSSI());
        wifiConnected = true;
        return true;
    }
    
    Serial.println("");
    Serial.println("WiFi reconnection failed");
    wifiConnected = false;
    return false;
}

/**
 * Initialize NTP time
 */
bool initNTP() {
    Serial.println("Initializing NTP...");
    configTime(NTP_TIMEZONE * 3600 + NTP_TIMEZONE_MIN * 60, 0, NTP_SERVER);
    
    // Wait for time to be set
    struct tm timeinfo;
    int attempts = 0;
    while (getLocalTime(&timeinfo) == 0 && attempts < 10) {
        Serial.println("Waiting for NTP time...");
        delay(1000);
        attempts++;
    }
    
    if (getLocalTime(&timeinfo)) {
        Serial.println("NTP time synchronized");
        char timeString[64];
        strftime(timeString, sizeof(timeString), "%Y-%m-%d %H:%M:%S", &timeinfo);
        Serial.printf("Current time: %s\n", timeString);
        return true;
    } else {
        Serial.println("Failed to get NTP time");
        return false;
    }
}

/**
 * Get current timestamp string
 */
String getTimestamp() {
    struct tm timeinfo;
    if (getLocalTime(&timeinfo)) {
        char timestamp[32];
        strftime(timestamp, sizeof(timestamp), "%Y-%m-%dT%H:%M:%S", &timeinfo);
        return String(timestamp);
    }
    return String("1970-01-01T00:00:00");
}

/**
 * Upload temperature to backend server
 */
bool uploadToBackend(const String& deviceId, const String& name, int age, const String& gender, float temperature, const String& unit, const String& timestamp) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("WiFi not connected, storing in buffer");
        addToBuffer(deviceId, name, age, gender, temperature, unit, timestamp);
        return false;
    }
    
    HTTPClient http;
    
    http.begin(String(BACKEND_SERVER) + BACKEND_UPLOAD_PATH);
    http.addHeader("Content-Type", "application/json");
    
    StaticJsonDocument<256> doc;
    doc["device_id"] = deviceId;
    doc["patient_name"] = name;
    doc["patient_age"] = age;
    doc["patient_gender"] = gender;
    doc["temperature"] = temperature;
    doc["unit"] = unit;
    doc["timestamp"] = timestamp;
    
    String json;
    serializeJson(doc, json);
    
    int httpCode = http.POST(json);
    
    if (httpCode == 200 || httpCode == 201) {
        Serial.println("Backend upload successful");
        http.end();
        return true;
    } else {
        Serial.printf("Backend upload failed: %d, trying MongoDB fallback\n", httpCode);
        http.end();
        // Try MongoDB fallback
        return uploadToMongoDB(deviceId, name, age, gender, temperature, unit, timestamp);
    }
}

/**
 * Check available heap memory
 */
uint32_t getFreeHeap() {
    return ESP.getFreeHeap();
}

/**
 * Check if system is in low memory condition
 */
bool isLowMemory() {
    uint32_t freeHeap = getFreeHeap();
    return freeHeap < MIN_HEAP_MEMORY;
}

/**
 * Print memory status
 */
void printMemoryStatus() {
    uint32_t freeHeap = getFreeHeap();
    Serial.printf("MEMORY: Free heap: %u bytes, Low memory: %s, Buffer: %d/%d\n", 
        freeHeap, 
        isLowMemory() ? "YES" : "NO",
        bufferCount,
        MAX_BUFFERED_READINGS);
}

/**
 * Add temperature reading to local buffer
 */
void addToBuffer(const String& deviceId, const String& name, int age, const String& gender, 
                 float temperature, const String& unit, const String& timestamp) {
    if (bufferCount >= MAX_BUFFERED_READINGS) {
        // Buffer is full, remove oldest entry
        Serial.println("BUFFER: Full, removing oldest entry");
        for (int i = 0; i < bufferCount - 1; i++) {
            tempBuffer[i] = tempBuffer[i + 1];
        }
        bufferCount--;
    }
    
    tempBuffer[bufferCount].device_id = deviceId;
    tempBuffer[bufferCount].patient_name = name;
    tempBuffer[bufferCount].patient_age = age;
    tempBuffer[bufferCount].patient_gender = gender;
    tempBuffer[bufferCount].temperature = temperature;
    tempBuffer[bufferCount].unit = unit;
    tempBuffer[bufferCount].timestamp = timestamp;
    tempBuffer[bufferCount].stored_at = millis();
    bufferCount++;
    
    Serial.printf("BUFFER: Added reading, count: %d/%d\n", bufferCount, MAX_BUFFERED_READINGS);
}

/**
 * Upload to MongoDB endpoint (fallback)
 */
bool uploadToMongoDB(const String& deviceId, const String& name, int age, const String& gender, 
                      float temperature, const String& unit, const String& timestamp) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("WiFi not connected for MongoDB upload, storing in buffer");
        addToBuffer(deviceId, name, age, gender, temperature, unit, timestamp);
        return false;
    }
    
    HTTPClient http;
    
    http.begin(String(MONGODB_SERVER) + MONGODB_UPLOAD_PATH);
    http.addHeader("Content-Type", "application/json");
    
    StaticJsonDocument<256> doc;
    doc["device_id"] = deviceId;
    doc["patient_name"] = name;
    doc["patient_age"] = age;
    doc["patient_gender"] = gender;
    doc["temperature"] = temperature;
    doc["unit"] = unit;
    doc["timestamp"] = timestamp;
    doc["source"] = "esp32";
    doc["memory_status"] = isLowMemory() ? "low" : "normal";
    doc["free_heap"] = getFreeHeap();
    
    String json;
    serializeJson(doc, json);
    
    int httpCode = http.POST(json);
    
    if (httpCode == 200 || httpCode == 201) {
        Serial.println("MongoDB upload successful");
        http.end();
        return true;
    } else {
        Serial.printf("MongoDB upload failed: %d, storing in buffer\n", httpCode);
        // Store in buffer as last resort
        addToBuffer(deviceId, name, age, gender, temperature, unit, timestamp);
        http.end();
        return false;
    }
}

/**
 * Flush buffered readings to server
 */
void flushBuffer() {
    if (bufferCount == 0) {
        Serial.println("BUFFER: Nothing to flush");
        return;
    }
    
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("BUFFER: WiFi not connected, cannot flush");
        return;
    }
    
    Serial.printf("BUFFER: Flushing %d readings...\n", bufferCount);
    
    int uploaded = 0;
    for (int i = 0; i < bufferCount; i++) {
        // Try primary backend first
        if (uploadToBackend(tempBuffer[i].device_id, 
                           tempBuffer[i].patient_name, 
                           tempBuffer[i].patient_age, 
                           tempBuffer[i].patient_gender,
                           tempBuffer[i].temperature,
                           tempBuffer[i].unit,
                           tempBuffer[i].timestamp)) {
            uploaded++;
        } else if (uploadToMongoDB(tempBuffer[i].device_id, 
                                  tempBuffer[i].patient_name, 
                                  tempBuffer[i].patient_age, 
                                  tempBuffer[i].patient_gender,
                                  tempBuffer[i].temperature,
                                  tempBuffer[i].unit,
                                  tempBuffer[i].timestamp)) {
            uploaded++;
        }
        delay(100); // Small delay between uploads
    }
    
    Serial.printf("BUFFER: Flushed %d/%d readings\n", uploaded, bufferCount);
    bufferCount = 0;
}

/**
 * Periodic memory check and buffer management
 */
void checkMemoryAndBuffer() {
    unsigned long now = millis();
    if (now - lastMemoryCheck >= MEMORY_CHECK_INTERVAL) {
        lastMemoryCheck = now;
        
        printMemoryStatus();
        
        // Check if we should flush buffer
        if (bufferCount > 0 && WiFi.status() == WL_CONNECTED) {
            // Flush some readings if we have enough memory
            if (!isLowMemory() && bufferCount >= 3) {
                flushBuffer();
            }
        }
        
        // Update low memory mode
        bool newLowMemory = isLowMemory();
        if (newLowMemory != lowMemoryMode) {
            lowMemoryMode = newLowMemory;
            Serial.printf("MEMORY: Low memory mode %s\n", lowMemoryMode ? "ENTERED" : "EXITED");
        }
    }
}

/**
 * Fetch patient info from backend server
 */
bool fetchPatientFromBackend(const String& deviceId, String& name, int& age, String& gender) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("WiFi not connected for patient fetch");
        return false;
    }
    
    HTTPClient http;
    String url = String(BACKEND_SERVER) + "/api/patient/" + deviceId;
    Serial.printf("Fetching patient from: %s\n", url.c_str());
    http.begin(url);
    
    int httpCode = http.GET();
    Serial.printf("Patient fetch HTTP code: %d\n", httpCode);
    
    if (httpCode == 200) {
        String response = http.getString();
        Serial.printf("Patient response: %s\n", response.c_str());
        
        // Check available memory before parsing
        uint32_t freeHeap = getFreeHeap();
        Serial.printf("MEMORY: Free heap before parse: %u bytes\n", freeHeap);
        
        // Use larger buffer for complex JSON (1024 bytes)
        StaticJsonDocument<1024> doc;
        DeserializationError error = deserializeJson(doc, response);
        
        if (!error) {
            name = doc["name"].as<String>();
            age = doc["age"].as<int>();
            gender = doc["gender"].as<String>();
            Serial.printf("Fetched patient: %s, %d, %s\n", name.c_str(), age, gender.c_str());
            http.end();
            return true;
        } else {
            Serial.printf("JSON deserialization error: %s\n", error.c_str());
        }
    }
    
    http.end();
    return false;
}

/**
 * Fetch all patients from backend server
 */
bool fetchAllPatientsFromBackend(std::vector<PatientData>& patientsList) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("WiFi not connected for patients fetch");
        return false;
    }
    
    HTTPClient http;
    String url = String(BACKEND_SERVER) + "/api/patients";
    Serial.printf("Fetching all patients from: %s\n", url.c_str());
    http.begin(url);
    
    int httpCode = http.GET();
    Serial.printf("Patients fetch HTTP code: %d\n", httpCode);
    
    if (httpCode == 200) {
        String response = http.getString();
        Serial.printf("Patients response length: %d bytes\n", response.length());
        
        // Check available memory before parsing
        uint32_t freeHeap = getFreeHeap();
        Serial.printf("MEMORY: Free heap before parse: %u bytes\n", freeHeap);
        
        // Use dynamic allocation instead of stack to avoid stack overflow
        // Allocate on heap - this is safer for large JSON documents
        DynamicJsonDocument* doc = new DynamicJsonDocument(16384);
        DeserializationError error = deserializeJson(*doc, response);
        
        if (!error) {
            JsonArray array = doc->as<JsonArray>();
            patientsList.clear();
            
            int count = 0;
            for (JsonObject patientObj : array) {
                if (count >= 20) break;  // Limit to 20 patients to avoid memory issues
                
                PatientData p;
                p.name = patientObj["name"].as<String>();
                p.age = patientObj["age"].as<int>();
                p.gender = patientObj["gender"].as<String>();
                p.device_id = patientObj["device_id"].as<String>();
                patientsList.push_back(p);
                Serial.printf("Parsed patient: %s, %d, %s, device_id: %s\n", p.name.c_str(), p.age, p.gender.c_str(), p.device_id.c_str());
                count++;
            }
            
            Serial.printf("Total patients loaded: %d\n", patientsList.size());
            http.end();
            delete doc;  // Free the allocated memory
            return patientsList.size() > 0;
        } else {
            Serial.printf("JSON deserialization error: %s\n", error.c_str());
        }
        delete doc;  // Clean up on error
    }
    
    http.end();
    return false;
}

/**
 * Fetch temperature for a specific patient from backend
 */
bool fetchPatientTemperature(const String& deviceId, const String& patientName, float& temperature) {
    if (WiFi.status() != WL_CONNECTED) {
        return false;
    }
    
    HTTPClient http;
    String url = String(BACKEND_SERVER) + "/api/temperature/latest?device_id=" + deviceId + "&patient_name=" + patientName;
    Serial.printf("Fetching temperature from: %s\n", url.c_str());
    http.begin(url);
    
    int httpCode = http.GET();
    
    if (httpCode == 200) {
        String response = http.getString();
        StaticJsonDocument<256> doc;
        DeserializationError error = deserializeJson(doc, response);
        
        if (!error && doc.containsKey("temperature")) {
            temperature = doc["temperature"].as<float>();
            Serial.printf("Fetched temperature for %s: %.1f C\n", patientName.c_str(), temperature);
            http.end();
            return true;
        }
    }
    
    http.end();
    return false;
}

/**
 * Fetch temperatures for all patients from backend
 */
void fetchAllPatientTemperatures() {
    if (!wifiConnected || !patientsLoaded || patients.empty()) {
        return;
    }
    
    Serial.println("Fetching temperatures for all patients...");
    
    for (size_t i = 0; i < patients.size(); i++) {
        float temp = 0.0;
        if (fetchPatientTemperature(patients[i].device_id, patients[i].name, temp)) {
            patients[i].temperature = temp;
            patients[i].hasTemperature = true;
            patients[i].lastMeasurement = millis();
            Serial.printf("Updated temp for %s: %.1f C\n", patients[i].name.c_str(), temp);
        }
    }
}

/**
 * Handle button press - GPIO 4 (Next Patient)
 */
void handleButton() {
    unsigned long now = millis();
    
    // Read current button state (LOW = pressed with internal pull-up)
    int buttonState = digitalRead(BUTTON_GPIO);
    
    // Static flag to track if we already handled this press
    static bool wasPressed = false;
    
    // SIMPLE BUTTON HANDLING - no debounce, just check if pressed
    if (buttonState == LOW) {
        // Button is currently pressed
        if (!wasPressed) {
            // First time detecting this press
            wasPressed = true;
            lastButtonPressTime = now;
            
            Serial.println("!!! BUTTON GPIO4 PRESSED !!!");
            Serial.printf("patientsLoaded=%d, size=%d, index=%d\n", 
                patientsLoaded, (int)patients.size(), currentPatientIndex);
            
            // Play beep
            digitalWrite(BUZZER_GPIO, HIGH);
            delay(100);
            digitalWrite(BUZZER_GPIO, LOW);
            
            // Cycle patient
            if (patientsLoaded && patients.size() > 0) {
                currentPatientIndex++;
                if (currentPatientIndex >= (int)patients.size()) {
                    currentPatientIndex = 0;
                }
                
                Serial.printf("Now showing patient index %d: %s\n", 
                    currentPatientIndex, patients[currentPatientIndex].name.c_str());
                
                // Update patient data
                patient = patients[currentPatientIndex];
                currentPatientDeviceId = patient.device_id;
                
                // Get temperature
                if (patient.hasTemperature) {
                    currentPatientTemp = patient.temperature;
                    hasCurrentTemp = true;
                } else {
                    currentPatientTemp = 0.0;
                    hasCurrentTemp = false;
                }
            } else {
                Serial.println("WARNING: patients not loaded, cannot cycle");
            }
            
            // Update display NOW
            Serial.println("Updating OLED display...");
            Serial.printf("Display params: name=%s, age=%d, temp=%.1f\n", 
                patient.name.c_str(), patient.age, currentPatientTemp);
            oledDisplay.displayPatientDetails(
                patient.name, patient.age, patient.gender, 
                currentPatientTemp, isBLEConnected(), patients.size(), currentPatientIndex);
            Serial.println("Display updated!");
        }
    } else {
        // Button not pressed - reset flag
        wasPressed = false;
    }
}

/**
 * Handle sensor button press - GPIO 14 (Press & Hold for temperature sensing)
 * LED turns ON while button is held, reads temperature
 */
void handleSensorButton() {
    unsigned long now = millis();
    
    // Read current button state
    int buttonState = digitalRead(SENSOR_BUTTON_GPIO);
    
    // Debug: Print button state periodically
    static unsigned long lastDebugPrint = 0;
    if (now - lastDebugPrint >= 1000) {
        lastDebugPrint = now;
        Serial.printf("DEBUG: Sensor button GPIO%d state: %d (LOW=pressed)\n", SENSOR_BUTTON_GPIO, buttonState);
    }
    
    // Button pressed - start sensing
    if (buttonState == LOW && !button2Pressed) {
        button2Pressed = true;
        button2LastPress = now;
        
        Serial.println("BUTTON GPIO14: PRESSED - Starting temperature sensing...");
        
        // Turn ON LED during sensing (GPIO 13)
        digitalWrite(LED_GPIO, HIGH);
        
        // Start sensing mode
        isSensing = true;
        sensingStartTime = millis();
        readingCount = 0;
        
        // Show "Sensing..." on OLED
        oledDisplay.showSensing();
    } else if (buttonState == HIGH && button2Pressed) {
        // Button released
        button2Pressed = false;
        
        if (isSensing && readingCount > 0) {
            // Calculate average from readings taken so far
            float sum = 0;
            for (int i = 0; i < readingCount; i++) {
                sum += temperatureReadings[i];
            }
            float avgTemp = sum / readingCount;
            
            // Store temperature for current patient
            currentPatientTemp = avgTemp;
            hasCurrentTemp = true;
            
            // Update stored temperature for current patient
            if (patientsLoaded && currentPatientIndex < (int)patients.size()) {
                patients[currentPatientIndex].temperature = avgTemp;
                patients[currentPatientIndex].hasTemperature = true;
                patients[currentPatientIndex].lastMeasurement = millis();
            }
            
            Serial.printf("SENSING COMPLETE: Average temperature: %.1f C (from %d readings)\n", avgTemp, readingCount);
            
            // Upload to backend
            String timestamp = getTimestamp();
            String uploadDeviceId = DEVICE_ID;
            uploadToBackend(uploadDeviceId, patient.name, patient.age, patient.gender, avgTemp, "C", timestamp);
            
            // Update BLE
            updateTemperatureData(patient.name, patient.age, patient.gender, avgTemp);
            
            // Display on OLED
            oledDisplay.displayPatientDetails(patient.name, patient.age, patient.gender, avgTemp, isBLEConnected(), patients.size(), currentPatientIndex);
            
            // Play beep sound
            playBeep();
            
            // LED indicator for fever
            if (tempSensor.isFever(avgTemp)) {
                digitalWrite(FEVER_LED_GPIO, HIGH);
            } else {
                digitalWrite(FEVER_LED_GPIO, LOW);
            }
        }
        
        isSensing = false;
        readingCount = 0;
        digitalWrite(LED_GPIO, LOW);
    }
}

/**
 * Handle previous button press - GPIO 5 (Previous Patient)
 */
void handlePrevButton() {
    unsigned long now = millis();
    
    // Read current button state
    int buttonState = digitalRead(PREV_BUTTON_GPIO);
    
    // Static flag to track if we already handled this press
    static bool wasPressed = false;
    
    // Check if button is pressed
    if (buttonState == LOW) {
        if (!wasPressed) {
            wasPressed = true;
            lastButtonPressTime = now;
            
            Serial.println("!!! BUTTON GPIO5 PRESSED (Previous) !!!");
            Serial.printf("patientsLoaded=%d, size=%d, index=%d\n", 
                patientsLoaded, (int)patients.size(), currentPatientIndex);
            
            // Play beep
            digitalWrite(BUZZER_GPIO, HIGH);
            delay(100);
            digitalWrite(BUZZER_GPIO, LOW);
            
            // Cycle patient backwards
            if (patientsLoaded && patients.size() > 0) {
                if (currentPatientIndex > 0) {
                    currentPatientIndex--;
                } else {
                    currentPatientIndex = patients.size() - 1;
                }
                
                Serial.printf("Now showing patient index %d: %s\n", 
                    currentPatientIndex, patients[currentPatientIndex].name.c_str());
                
                // Update patient data
                patient = patients[currentPatientIndex];
                currentPatientDeviceId = patient.device_id;
                
                // Get temperature
                if (patient.hasTemperature) {
                    currentPatientTemp = patient.temperature;
                    hasCurrentTemp = true;
                } else {
                    currentPatientTemp = 0.0;
                    hasCurrentTemp = false;
                }
            } else {
                Serial.println("WARNING: patients not loaded, cannot cycle");
            }
            
            // Update display NOW
            Serial.println("Updating OLED display...");
            Serial.printf("Display params: name=%s, age=%d, temp=%.1f\n", 
                patient.name.c_str(), patient.age, currentPatientTemp);
            oledDisplay.displayPatientDetails(
                patient.name, patient.age, patient.gender, 
                currentPatientTemp, isBLEConnected(), patients.size(), currentPatientIndex);
            Serial.println("Display updated!");
        }
    } else {
        // Button not pressed - reset flag
        wasPressed = false;
    }
}

/**
 * Handle refresh button press - GPIO 16 (Refresh Patient List)
 * Fetches the latest patient list from backend and updates display
 */
void handleRefreshButton() {
    unsigned long now = millis();
    
    // Read current button state
    int buttonState = digitalRead(REFRESH_BUTTON_GPIO);
    
    // Check if button is pressed and cooldown has passed
    if (buttonState == LOW && !button16Pressed && (now - button16LastPress > 100)) {
        button16Pressed = true;
        button16LastPress = now;
        
        Serial.println("BUTTON GPIO16: PRESSED - Refresh Patient List");
        
        // Play beep to indicate refresh started
        playBeep();
        
        // Show refresh message on display
        oledDisplay.showRefreshing();
        
        // Fetch all patients from backend
        if (wifiConnected) {
            std::vector<PatientData> newPatients;
            Serial.println("REFRESH: Fetching patient list from backend...");
            
            if (fetchAllPatientsFromBackend(newPatients)) {
                if (newPatients.size() > 0) {
                    // Preserve existing temperature data for patients that still exist
                    for (size_t i = 0; i < newPatients.size(); i++) {
                        for (size_t j = 0; j < patients.size(); j++) {
                            if (newPatients[i].name == patients[j].name) {
                                newPatients[i].temperature = patients[j].temperature;
                                newPatients[i].hasTemperature = patients[j].hasTemperature;
                                newPatients[i].lastMeasurement = patients[j].lastMeasurement;
                                newPatients[i].device_id = patients[j].device_id;  // Preserve device_id
                                break;
                            }
                        }
                    }
                    
                    patients = newPatients;
                    patientsLoaded = true;
                    
                    // Make sure currentPatientIndex is valid
                    if (currentPatientIndex >= (int)patients.size()) {
                        currentPatientIndex = 0;
                    }
                    
                    // Fetch temperatures for all patients
                    fetchAllPatientTemperatures();
                    
                    // Update current patient
                    if (patients.size() > 0) {
                        patient.name = patients[currentPatientIndex].name;
                        patient.age = patients[currentPatientIndex].age;
                        patient.gender = patients[currentPatientIndex].gender;
                        patient.device_id = patients[currentPatientIndex].device_id;
                        currentPatientDeviceId = patients[currentPatientIndex].device_id;
                        
                        if (patients[currentPatientIndex].hasTemperature) {
                            currentPatientTemp = patients[currentPatientIndex].temperature;
                            hasCurrentTemp = true;
                        } else {
                            currentPatientTemp = 0.0;
                            hasCurrentTemp = false;
                        }
                        
                        Serial.printf("REFRESH: Updated patients: %d total, showing: %s\n", 
                            patients.size(), patient.name.c_str());
                        
                        // Display updated patient info
                        oledDisplay.displayPatientDetails(
                            patient.name, patient.age, patient.gender, 
                            currentPatientTemp, isBLEConnected(), patients.size(), currentPatientIndex);
                        
                        // Play success beep
                        playBeep();
                        delay(100);
                        playBeep();
                    }
                }
            } else {
                Serial.println("REFRESH: Failed to fetch patient list");
                // Play error beep
                digitalWrite(BUZZER_GPIO, HIGH);
                delay(500);
                digitalWrite(BUZZER_GPIO, LOW);
            }
        } else {
            Serial.println("REFRESH: WiFi not connected, cannot refresh patient list");
            // Play error beep
            digitalWrite(BUZZER_GPIO, HIGH);
            delay(500);
            digitalWrite(BUZZER_GPIO, LOW);
        }
    } else if (buttonState == HIGH && button16Pressed) {
        // Button released
        button16Pressed = false;
    }
}

/**
 * Process temperature sensing - collect readings for 5 seconds
 */
void processSensing() {
    if (!isSensing) return;
    
    unsigned long currentTime = millis();
    unsigned long elapsed = currentTime - sensingStartTime;
    
    // Check if sensing duration has passed
    if (elapsed >= SENSING_DURATION_MS) {
        // Calculate average temperature
        if (readingCount > 0) {
            float sum = 0;
            for (int i = 0; i < readingCount; i++) {
                sum += temperatureReadings[i];
            }
            float avgTemp = sum / readingCount;
            
            // Store temperature for current patient
            currentPatientTemp = avgTemp;
            hasCurrentTemp = true;
            
            // Update stored temperature for current patient
            if (patientsLoaded && currentPatientIndex < (int)patients.size()) {
                patients[currentPatientIndex].temperature = avgTemp;
                patients[currentPatientIndex].hasTemperature = true;
                patients[currentPatientIndex].lastMeasurement = millis();
            }
            
            Serial.printf("SENSING COMPLETE: Average temperature: %.1f C (from %d readings)\n", avgTemp, readingCount);
            
            // Upload to backend - ALWAYS use the ESP32's own device_id (not the patient's device_id)
            // This allows ONE ESP32 to handle multiple patients
            String timestamp = getTimestamp();
            String uploadDeviceId = DEVICE_ID;  // Use ESP32's own device ID
            
            Serial.printf("UPLOAD: Using device_id=%s for patient=%s\n", uploadDeviceId.c_str(), patient.name.c_str());
            
            uploadToBackend(
                uploadDeviceId,
                patient.name,
                patient.age,
                patient.gender,
                avgTemp,
                "C",
                timestamp
            );
            
            // Update BLE
            updateTemperatureData(patient.name, patient.age, patient.gender, avgTemp);
            
            // Display on OLED
            oledDisplay.displayPatientDetails(patient.name, patient.age, patient.gender, avgTemp, isBLEConnected(), patients.size(), currentPatientIndex);
            
            // Turn OFF status LED after sensing is complete (GPIO 12)
            digitalWrite(LED_GPIO, LOW);
            
            // Play beep sound on buzzer after sensing is complete
            playBeep();
            
            // LED indicator for fever (fever LED - GPIO 15)
            if (tempSensor.isFever(avgTemp)) {
                digitalWrite(FEVER_LED_GPIO, HIGH);
            } else {
                digitalWrite(FEVER_LED_GPIO, LOW);
            }
        }
        
        isSensing = false;
        readingCount = 0;
        return;
    }
    
    // Take temperature readings every 500ms during sensing
    static unsigned long lastReading = 0;
    if (currentTime - lastReading >= 500 && readingCount < 10) {
        lastReading = currentTime;
        
        float temp = tempSensor.readTemperature(3);
        Serial.printf("SENSING DEBUG: Raw temp reading: %.2f C\n", temp);
        if (!isnan(temp) && temp > 20.0 && temp < 100.0) {
            temperatureReadings[readingCount] = temp;
            readingCount++;
            Serial.printf("SENSING: Reading %d: %.1f C\n", readingCount, temp);
        } else {
            Serial.printf("SENSING WARNING: Invalid reading discarded (temp=%.2f)\n", temp);
        }
    }
}

/**
 * Update patient information
 * @param name New patient name
 * @param age New patient age
 * @param gender New patient gender
 */
void updatePatientInfo(const String& name, int age, const String& gender) {
    patient.name = name;
    patient.age = age;
    patient.gender = gender;
    Serial.printf("Patient: %s, %d, %s\n", name.c_str(), age, gender.c_str());
}

/**
 * Setup function
 */
void setup() {
    // Initialize serial
    Serial.begin(115200);
    delay(1000);
    
    Serial.println("========================================");
    Serial.println("ESP32 Body Temperature Monitor");
    Serial.println("========================================");
    
    // Initialize I2C
    initI2C();
    delay(500); // Give devices time to settle
    scanI2CDevices();
    delay(200);
    
    // Initialize LED
    initLED();
    
    // Initialize button
    initButton();
    
    // Scan for WiFi networks first to verify hardware
    scanWiFiNetworks();
    
    // Initialize WiFi and NTP FIRST (before sensors that may hang)
    if (initWiFi()) {
        initNTP();
        Serial.println("WiFi connected successfully");
    } else {
        Serial.println("WARNING: WiFi connection failed, continuing anyway...");
    }
    
    // Initialize temperature sensor (with retry and more detailed logging)
    Serial.println("Initializing temperature sensor...");
    int sensorAttempts = 0;
    while (!tempSensor.begin() && sensorAttempts < 5) {
        Serial.printf("Sensor initialization attempt %d failed, retrying...\n", sensorAttempts + 1);
        delay(500);
        sensorAttempts++;
    }
    if (tempSensor.isInitialized()) {
        Serial.println("Temperature sensor initialized successfully!");
        // Print sensor info
        float emissivity = 0;
        Serial.printf("Sensor ready for readings\n");
    } else {
        Serial.println("WARNING: Temperature sensor failed to initialize - running without sensor");
        Serial.println("Please check:\n1. I2C wiring (SDA=GPIO21, SCL=GPIO22)\n2. Sensor power (3.3V or 5V)\n3. Sensor address (0x5A)");
    }
    
    delay(200);
    
    // Initialize display
    if (oledDisplay.begin()) {
        oledDisplay.showStartup();
        delay(2000);
    } else {
        Serial.println("WARNING: Display failed to initialize");
    }
    
    // Fetch all patients for cycling feature (after WiFi is ready)
    if (wifiConnected) {
        Serial.println("Fetching all patients from backend...");
        if (fetchAllPatientsFromBackend(patients)) {
            if (patients.size() > 0) {
                patientsLoaded = true;
                currentPatientIndex = 0;
                
                // Fetch temperatures for all patients
                fetchAllPatientTemperatures();
                
                // Set the first patient as current
                patient.name = patients[0].name;
                patient.age = patients[0].age;
                patient.gender = patients[0].gender;
                patient.device_id = patients[0].device_id;
                currentPatientDeviceId = patients[0].device_id;
                
                if (patients[0].hasTemperature) {
                    currentPatientTemp = patients[0].temperature;
                    hasCurrentTemp = true;
                }
                
                Serial.printf("Loaded first patient: %s, device_id: %s, temp: %.1f\n", patient.name.c_str(), currentPatientDeviceId.c_str(), currentPatientTemp);
                patient.gender = patients[0].gender;
                Serial.printf("Loaded %d patients, showing first: %s\n", 
                    patients.size(), patient.name.c_str());
            }
        } else {
            Serial.println("Failed to fetch all patients, using single patient mode");
        }
    }
    
#if 0
    // Initialize BLE (DISABLED due to crashes)
    initBLE();
    registerGATTService();
    startAdvertising();
    Serial.println("BLE: Initialization complete");
#endif
    Serial.println("BLE: Disabled (commented out due to crashes)");
    
    // Fetch patient from backend on startup if WiFi is connected (for single patient mode)
    if (wifiConnected && !patientsLoaded) {
        Serial.println("WiFi connected, fetching patient from backend...");
        String fetchedName = "";
        int fetchedAge = 0;
        String fetchedGender = "";
        
        if (fetchPatientFromBackend(DEVICE_ID, fetchedName, fetchedAge, fetchedGender)) {
            if (fetchedName.length() > 0) {
                patient.name = fetchedName;
                patient.age = fetchedAge;
                patient.gender = fetchedGender;
                patientFetched = true;
                Serial.printf("Initial patient fetch: %s, %d, %s\n", 
                    patient.name.c_str(), patient.age, patient.gender.c_str());
            }
        } else {
            Serial.println("Initial patient fetch failed");
        }
    } else if (wifiConnected && patientsLoaded) {
        // Already loaded patients from fetchAllPatientsFromBackend
        patientFetched = true;
    } else {
        Serial.println("WiFi not connected, cannot fetch patient");
    }
    
    // Set default patient if no patient fetched
    if (!patientFetched) {
        updatePatientInfo(DEFAULT_NAME, DEFAULT_AGE, DEFAULT_GENDER);
        patientFetched = true; // Mark as ready with default patient
        Serial.println("Using default patient data");
    }
    
    // ALWAYS display patient info on OLED after setup (guaranteed display)
    Serial.printf("FINAL: Displaying patient - Name: %s, Age: %d, Gender: %s\n", 
        patient.name.c_str(), patient.age, patient.gender.c_str());
    oledDisplay.displayPatientDetails(
        patient.name, 
        patient.age, 
        patient.gender, 
        currentPatientTemp, 
        isBLEConnected(), 
        patients.size(), 
        currentPatientIndex
    );
    
    systemReady = true;
    Serial.println("System initialization complete");
    Serial.println("========================================");
}

/**
 * Main loop
 */
void loop() {
    // Handle buttons
    handleButton();
    handleSensorButton();
    handlePrevButton();
    handleRefreshButton();
    
    // Process temperature sensing
    processSensing();
    
    // If sensing, skip normal temperature reading
    if (isSensing) {
        delay(10);
        return;
    }
    
    // Memory monitoring and buffer management
    checkMemoryAndBuffer();
    
    // Get current time
    unsigned long currentMillis = millis();
    
    // Handle WiFi reconnection - try more frequently
    // Use exponential backoff: try every 10s initially, increase to 60s
    static unsigned long wifiReconnectInterval = 10000;  // Start with 10 seconds
    static unsigned long lastWiFiCheck = 0;
    
    if (!wifiConnected && (currentMillis - lastWiFiCheck >= wifiReconnectInterval)) {
        lastWiFiCheck = currentMillis;
        
        // Print diagnostic info
        int wifiStatus = WiFi.status();
        Serial.printf("WiFi status check: %d (0=idle, 1=no ssid, 2=scan complete, 3=connected, 4=failed)\n", wifiStatus);
        
        if (tryWiFiReconnect()) {
            // Reset interval on successful connection
            wifiReconnectInterval = 10000;
            
            // Re-initialize NTP after reconnection
            initNTP();
        } else {
            // Increase interval for next attempt (up to 60 seconds)
            if (wifiReconnectInterval < 60000) {
                wifiReconnectInterval *= 2;
            }
            Serial.printf("WiFi reconnect interval increased to: %lu ms\n", wifiReconnectInterval);
        }
    }
    
    // Handle BLE disconnect
    handleBLEDisconnect();
    
    // Fetch patient info when BLE connects (immediately after connection)
    static bool wasBLEConnected = false;
    
    if (isBLEConnected() && !wasBLEConnected) {
        // BLE just connected - fetch patient immediately
        if (wifiConnected) {
            String fetchedName = "";
            int fetchedAge = 0;
            String fetchedGender = "";
            
            if (fetchPatientFromBackend(DEVICE_ID, fetchedName, fetchedAge, fetchedGender)) {
                if (fetchedName.length() > 0) {
                    patient.name = fetchedName;
                    patient.age = fetchedAge;
                    patient.gender = fetchedGender;
                    patientFetched = true;
                    Serial.printf("Updated patient from backend on BLE connect: %s, %d, %s\n", 
                        patient.name.c_str(), patient.age, patient.gender.c_str());
                }
            }
        }
    }
    wasBLEConnected = isBLEConnected();
    
    // Read temperature at intervals - ONLY for display, no auto-upload
    // Temperature is now measured per-patient when switching or pressing sensor button
    unsigned long currentTime = millis();
    
    // Check if button was pressed recently - if so, ALWAYS update display to show selected patient
    // This ensures the button-selected patient is always displayed
    bool buttonRecentlyPressedCheck = (currentTime - lastButtonPressTime) < BUTTON_DISPLAY_HOLD_TIME;
    
    // Display update - runs every 2 seconds OR immediately after button press
    if (buttonRecentlyPressedCheck || (currentTime - lastTempRead >= 2000)) {
        if (buttonRecentlyPressedCheck) {
            // Button was pressed - force display update with current patient
            lastTempRead = currentTime;  // Reset timer
        }
        
        // Display stored temperature if available - ALWAYS show patient info
        if (systemReady && patientFetched) {
            Serial.printf("DISPLAY TEMP: %.1f C\n", currentPatientTemp);
            
            // Force display update - ALWAYS call displayPatientDetails
            Serial.printf("MAIN: Calling displayPatientDetails with name=%s, age=%d, gender=%s, temp=%.1f\n", 
                patient.name.c_str(), patient.age, patient.gender.c_str(), currentPatientTemp);
            
            // Check if display is initialized
            if (!oledDisplay.isInitialized()) {
                Serial.println("ERROR: Display not initialized!");
            }
            
            oledDisplay.displayPatientDetails(
                patient.name,
                patient.age,
                patient.gender,
                currentPatientTemp,
                isBLEConnected(),
                patients.size(),
                currentPatientIndex
            );
            
            Serial.println("MAIN: Display update complete");
            
            // LED indicator for fever
            if (hasCurrentTemp && tempSensor.isFever(currentPatientTemp)) {
                digitalWrite(FEVER_LED_GPIO, HIGH);
            } else {
                digitalWrite(FEVER_LED_GPIO, LOW);
            }
        } else if (systemReady) {
            // Show default/loading message
            oledDisplay.showStartup();
        }
    }
    
    // Small delay
    delay(10);
}
