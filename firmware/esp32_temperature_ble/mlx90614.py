"""
MLX90614 Infrared Temperature Sensor Driver for MicroPython
"""

import machine
import time

class MLX90614:
    """MLX90614 Infrared Temperature Sensor"""
    
    # Register addresses
    RAM_ACCESS = 0x00
    EEPROM_ACCESS = 0x20
    RAM_SIZE = 32
    
    # RAM addresses
    RAM_TA = 0x06  # Ambient temperature
    RAM_TO1 = 0x07  # Object 1 temperature
    RAM_TO2 = 0x08  # Object 2 temperature
    RAM_TO3 = 0x09  # Object 3 temperature
    RAM_TO4 = 0x0A  # Object 4 temperature
    
    # EEPROM addresses
    EEPROM_TOMAX = 0x00
    EEPROM_TOMIN = 0x01
    EEPROM_PWMCTRL = 0x02
    EEPROM_TARANGE = 0x03
    EEPROM_KE = 0x04
    EEPROM_CONFIG = 0x05
    EEPROM_ADDR = 0x0E
    EEPROM_ID1 = 0x10
    EEPROM_ID2 = 0x11
    EEPROM_ID3 = 0x12
    EEPROM_ID4 = 0x13
    
    def __init__(self, i2c, address=0x5A):
        """Initialize MLX90614 sensor
        
        Args:
            i2c: I2C bus instance
            address: I2C address of the sensor
        """
        self.i2c = i2c
        self.address = address
        self._check_device()
    
    def _check_device(self):
        """Check if device is connected"""
        devices = self.i2c.scan()
        if self.address not in devices:
            raise ValueError(f"MLX90614 not found at address {hex(self.address)}")
    
    def _read_word(self, register):
        """Read a 16-bit word from the sensor
        
        Args:
            register: Register address
            
        Returns:
            16-bit value
        """
        data = self.i2c.readfrom_mem(self.address, register, 2)
        value = data[0] | (data[1] << 8)
        
        # Handle CRC if needed (PEC is optional)
        return value
    
    def _read_temp(self, register):
        """Read temperature from specified register
        
        Args:
            register: Temperature register
            
        Returns:
            Temperature in Celsius
        """
        temp = self._read_word(register)
        
        # Convert to Celsius (sensor output is in 0.02 Kelvin)
        celsius = (temp * 0.02) - 273.15
        
        return celsius
    
    @property
    def ambient_temperature(self):
        """Get ambient temperature
        
        Returns:
            Ambient temperature in Celsius
        """
        return self._read_temp(self.RAM_TA)
    
    @property
    def object_temperature(self):
        """Get object temperature (single measurement)
        
        Returns:
            Object temperature in Celsius
        """
        return self._read_temp(self.RAM_TO1)
    
    @property
    def object1_temperature(self):
        """Get object 1 temperature
        
        Returns:
            Object 1 temperature in Celsius
        """
        return self._read_temp(self.RAM_TO1)
    
    @property
    def object2_temperature(self):
        """Get object 2 temperature
        
        Returns:
            Object 2 temperature in Celsius
        """
        return self._read_temp(self.RAM_TO2)
    
    def read_temperature(self, samples=3):
        """Read temperature with averaging
        
        Args:
            samples: Number of samples to average
            
        Returns:
            Average temperature in Celsius
        """
        temps = []
        for _ in range(samples):
            temp = self.object_temperature
            if 20.0 <= temp <= 45.0:  # Valid human body temperature range
                temps.append(temp)
            time.sleep_ms(50)
        
        if temps:
            return sum(temps) / len(temps)
        return 0.0
    
    def is_valid_temperature(self, temp):
        """Check if temperature is in valid range for human body
        
        Args:
            temp: Temperature in Celsius
            
        Returns:
            True if valid, False otherwise
        """
        return 30.0 <= temp <= 45.0
    
    @property
    def device_id(self):
        """Get device ID
        
        Returns:
            Device ID
        """
        id1 = self._read_word(self.EEPROM_ID1)
        id2 = self._read_word(self.EEPROM_ID2)
        return (id1 << 16) | id2


def create_mlx90614(sda=21, scl=22, freq=400000, address=0x5A):
    """Create MLX90614 instance with default settings
    
    Args:
        sda: GPIO pin for SDA
        scl: GPIO pin for SCL
        freq: I2C frequency
        address: I2C address
        
    Returns:
        MLX90614 instance
    """
    i2c = machine.I2C(0, sda=machine.Pin(sda), scl=machine.Pin(scl), freq=freq)
    return MLX90614(i2c, address)
