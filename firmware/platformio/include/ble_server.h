/**
 * BLE Server Header
 * NimBLE GATT Server for ESP32
 */

#ifndef BLE_SERVER_H
#define BLE_SERVER_H

#include <Arduino.h>
#include <NimBLEDevice.h>
#include <NimBLEUtils.h>
#include <NimBLEServer.h>
#include <NimBLEDescriptor.h>
#include "config.h"

// Temperature data structure
struct TemperatureData {
    String deviceId;
    String name;
    int age;
    String gender;
    float temperature;
    String unit;
    String timestamp;
};

// BLE Server and Service
static BLEServer* pServer = nullptr;
static BLEService* pService = nullptr;
static BLECharacteristic* pCharacteristic = nullptr;

// Connection state
static bool deviceConnected = false;
static bool oldDeviceConnected = false;

// Device name
static String deviceName = DEVICE_NAME;

// Temperature data
static TemperatureData currentData = {
    DEVICE_ID,
    DEFAULT_NAME,
    DEFAULT_AGE,
    DEFAULT_GENDER,
    0.0,
    "C",
    ""
};

// Callback class for BLE Server
class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
        deviceConnected = true;
        Serial.println("BLE: Device connected");
        // Note: Patient fetch will happen in main loop via lastPatientFetch timing
    };

    void onDisconnect(BLEServer* pServer) {
        deviceConnected = false;
        Serial.println("BLE: Device disconnected");
    }
};

// Callback class for BLE Characteristic
class MyCharacteristicCallbacks: public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
        std::string value = pCharacteristic->getValue();
        
        if (value.length() > 0) {
            Serial.print("BLE: Received value: ");
            for (size_t i = 0; i < value.length(); i++) {
                Serial.print((char)value[i]);
            }
            Serial.println();
        }
    }

    void onRead(BLECharacteristic *pCharacteristic) {
        Serial.println("BLE: Characteristic read request");
    }
};

/**
 * Initialize BLE server
 */
void initBLE() {
    Serial.println("Initializing BLE...");
    
    // Set BLE device name
    BLEDevice::init(deviceName.c_str());
    
    // Get the created server
    pServer = BLEDevice::getServer();
    
    // Set callbacks
    pServer->setCallbacks(new MyServerCallbacks());
    
    Serial.printf("BLE: Device name: %s\n", deviceName.c_str());
    Serial.println("BLE: Initialization complete");
}

/**
 * Register GATT service and characteristic
 */
void registerGATTService() {
    Serial.println("Registering GATT service...");
    
    pService = pServer->createService(BLE_SERVICE_UUID);
    
    pCharacteristic = pService->createCharacteristic(
        BLE_CHARACTERISTIC_UUID,
        NIMBLE_PROPERTY::READ |
        NIMBLE_PROPERTY::WRITE |
        NIMBLE_PROPERTY::NOTIFY
    );
    
    pCharacteristic->setCallbacks(new MyCharacteristicCallbacks());
    
    // Set initial value
    pCharacteristic->setValue("{}");
    
    pService->start();
    
    Serial.printf("BLE: Service UUID: %s\n", BLE_SERVICE_UUID);
    Serial.printf("BLE: Characteristic UUID: %s\n", BLE_CHARACTERISTIC_UUID);
    Serial.println("BLE: GATT service registered");
}

/**
 * Start BLE advertising
 */
void startAdvertising() {
    Serial.println("Starting BLE advertising...");
    
    BLEAdvertising* pAdvertising = BLEDevice::getAdvertising();
    
    pAdvertising->addServiceUUID(BLE_SERVICE_UUID);
    
    pAdvertising->setScanResponse(true);
    pAdvertising->setMinPreferred(0x06);
    pAdvertising->setMinPreferred(0x12);
    
    BLEDevice::startAdvertising();
    
    Serial.println("BLE: Advertising started");
}

/**
 * Stop BLE advertising
 */
void stopAdvertising() {
    Serial.println("Stopping BLE advertising...");
    BLEDevice::getAdvertising()->stop();
}

/**
 * Update temperature data
 */
void updateTemperatureData(const String& name, int age, const String& gender, float temperature) {
    char timestamp[32];
    time_t now = time(nullptr);
    strftime(timestamp, sizeof(timestamp), "%Y-%m-%dT%H:%M:%S", localtime(&now));
    
    currentData.name = name;
    currentData.age = age;
    currentData.gender = gender;
    currentData.temperature = temperature;
    currentData.timestamp = String(timestamp);
    
    String json = "{";
    json += "\"device_id\":\"" + currentData.deviceId + "\",";
    json += "\"name\":\"" + currentData.name + "\",";
    json += "\"age\":" + String(currentData.age) + ",";
    json += "\"gender\":\"" + currentData.gender + "\",";
    json += "\"temperature\":" + String(currentData.temperature, 1) + ",";
    json += "\"unit\":\"" + currentData.unit + "\",";
    json += "\"timestamp\":\"" + currentData.timestamp + "\"";
    json += "}";
    
    if (pCharacteristic) {
        pCharacteristic->setValue(json.c_str());
        pCharacteristic->notify();
        
        Serial.printf("BLE: Broadcast data - %s\n", json.c_str());
    }
}

/**
 * Get current temperature data
 */
TemperatureData getTemperatureData() {
    return currentData;
}

/**
 * Get connection status
 */
bool isBLEConnected() {
    return deviceConnected;
}

/**
 * Check if BLE is in pairing/advertising mode (not connected)
 */
bool isBLEPairing() {
    return !deviceConnected;
}

/**
 * Handle BLE disconnection
 */
void handleBLEDisconnect() {
    if (!deviceConnected && oldDeviceConnected) {
        pServer->startAdvertising();
        oldDeviceConnected = deviceConnected;
        Serial.println("BLE: Restarting advertising");
    }
    
    if (deviceConnected && !oldDeviceConnected) {
        oldDeviceConnected = deviceConnected;
    }
}

/**
 * Reset BLE
 */
void resetBLE() {
    Serial.println("Resetting BLE...");
    
    if (pServer) {
        pServer->removeService(pService);
    }
    
    BLEDevice::deinit(false);
    delay(100);
    
    initBLE();
    registerGATTService();
    startAdvertising();
    
    Serial.println("BLE: Reset complete");
}

/**
 * Set device name
 */
void setDeviceName(const String& name) {
    deviceName = name;
}

#endif // BLE_SERVER_H
