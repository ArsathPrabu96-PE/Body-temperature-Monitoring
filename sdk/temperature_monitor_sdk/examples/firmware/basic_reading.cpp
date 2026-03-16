/**
 * Basic Temperature Reading Example
 * ESP32 Body Temperature Monitor SDK
 * 
 * This example demonstrates basic temperature reading
 * with the MLX90614 sensor and BLE communication.
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MLX90614.h>
#include <NimBLEDevice.h>

// Configuration
#define I2C_SDA 21
#define I2C_SCL 22
#define MLX90614_I2C_ADDR 0x5A

// BLE Configuration
#define DEVICE_NAME "HealthTemp001"
#define BLE_SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define BLE_CHARACTERISTIC_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"

// Global variables
Adafruit_MLX90614 mlx = Adafruit_MLX90614();
BLEServer* pServer = nullptr;
BLEService* pService = nullptr;
BLECharacteristic* pCharacteristic = nullptr;
bool deviceConnected = false;

// Callback for BLE server
class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
        deviceConnected = true;
        Serial.println("Device connected");
    }

    void onDisconnect(BLEServer* pServer) {
        deviceConnected = false;
        Serial.println("Device disconnected");
        // Restart advertising
        pServer->startAdvertising();
    }
};

void setup() {
    Serial.begin(115200);
    Serial.println("Basic Temperature Reading Example");
    Serial.println("===================================");

    // Initialize I2C
    Wire.begin(I2C_SDA, I2C_SCL);

    // Initialize MLX90614 sensor
    Serial.println("Initializing MLX90614 sensor...");
    if (!mlx.begin(MLX90614_I2C_ADDR, &Wire)) {
        Serial.println("Error: Could not find MLX90614!");
        while (1);
    }
    Serial.println("MLX90614 initialized!");

    // Set emissivity for human skin
    mlx.writeEmissivity(0.98);

    // Initialize BLE
    Serial.println("Initializing BLE...");
    BLEDevice::init(DEVICE_NAME);
    pServer = BLEDevice::getServer();
    pServer->setCallbacks(new MyServerCallbacks());

    // Create BLE service
    pService = pServer->createService(BLE_SERVICE_UUID);

    // Create characteristic
    pCharacteristic = pService->createCharacteristic(
        BLE_CHARACTERISTIC_UUID,
        BLECharacteristic::PROPERTY_READ |
        BLECharacteristic::PROPERTY_WRITE |
        BLECharacteristic::PROPERTY_NOTIFY
    );
    pCharacteristic->setValue("{}");
    pService->start();

    // Start advertising
    BLEAdvertising* pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(BLE_SERVICE_UUID);
    pAdvertising->setScanResponse(true);
    BLEDevice::startAdvertising();

    Serial.println("BLE initialized and advertising started");
    Serial.println("");
}

void loop() {
    // Read temperature
    float objectTemp = mlx.readObjectTempC();
    float ambientTemp = mlx.readAmbientTempC();

    Serial.println("=== Temperature Reading ===");
    Serial.printf("Object Temperature: %.1f C\n", objectTemp);
    Serial.printf("Ambient Temperature: %.1f C\n", ambientTemp);

    // Create JSON data
    String json = "{";
    json += "\"device_id\":\"" + String(DEVICE_NAME) + "\",";
    json += "\"name\":\"Demo\",";
    json += "\"age\":30,";
    json += "\"gender\":\"Male\",";
    json += "\"temperature\":" + String(objectTemp, 1) + ",";
    json += "\"unit\":\"C\"";
    json += "}";

    Serial.println("JSON Data: " + json);

    // Update BLE characteristic
    if (pCharacteristic != nullptr) {
        pCharacteristic->setValue(json.c_str());
        pCharacteristic->notify();
    }

    // Wait 5 seconds
    delay(5000);
}
