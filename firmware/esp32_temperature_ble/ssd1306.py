"""
SSD1306 OLED Display Driver for MicroPython
"""

import machine
import time

# SSD1306 Commands
SSD1306_SETCONTRAST = 0x81
SSD1306_DISPLAYALLON_RESUME = 0xA4
SSD1306_DISPLAYALLON = 0xA5
SSD1306_NORMALDISPLAY = 0xA6
SSD1306_INVERTDISPLAY = 0xA7
SSD1306_DISPLAYOFF = 0xAE
SSD1306_DISPLAYON = 0xAF
SSD1306_SETDISPLAYOFFSET = 0xD3
SSD1306_SETCOMPINS = 0xDA
SSD1306_SETVCOMDETECT = 0xDB
SSD1306_SETDISPLAYCLOCKDIV = 0xD5
SSD1306_SETPRECHARGE = 0xD9
SSD1306_SETMULTIPLEX = 0xA8
SSD1306_SETLOWCOLUMN = 0x00
SSD1306_SETHIGHCOLUMN = 0x10
SSD1306_SETSTARTLINE = 0x40
SSD1306_SETPAGEADDR = 0x22
SSD1306_COMSCANINC = 0xC0
SSD1306_COMSCANDEC = 0xC8
SSD1306_SEGREMAP = 0xA0
SSD1306_CHARGEPUMP = 0x8D
SSD1306_EXTERNALVCC = 0x01
SSD1306_SWITCHCAPVCC = 0x02

# Screen dimensions
SSD1306_128X64 = 0
SSD1306_128X32 = 1


class SSD1306:
    """SSD1306 OLED Display Driver"""
    
    def __init__(self, width, height, i2c, address=0x3C):
        """Initialize SSD1306 display
        
        Args:
            width: Display width in pixels
            height: Display height in pixels
            i2c: I2C bus instance
            address: I2C address of the display
        """
        self.width = width
        self.height = height
        self.i2c = i2c
        self.address = address
        self.pages = height // 8
        
        self._buffer = bytearray(self.width * self.pages)
        
        self._init_display()
    
    def _init_display(self):
        """Initialize the display"""
        self.command(SSD1306_DISPLAYOFF)
        self.command(SSD1306_SETDISPLAYCLOCKDIV)
        self.command(0x80)
        self.command(SSD1306_SETMULTIPLEX)
        self.command(self.height - 1)
        self.command(SSD1306_SETDISPLAYOFFSET)
        self.command(0x00)
        self.command(SSD1306_SETSTARTLINE | 0x00)
        self.command(SSD1306_CHARGEPUMP)
        self.command(0x14)
        self.command(SSD1306_MEMORYMODE)
        self.command(0x00)
        self.command(SSD1306_SEGREMAP | 0x01)
        self.command(SSD1306_COMSCANDEC)
        self.command(SSD1306_SETCOMPINS)
        if self.height == 64:
            self.command(0x12)
        else:
            self.command(0x02)
        self.command(SSD1306_SETCONTRAST)
        self.command(0xFF)
        self.command(SSD1306_SETPRECHARGE)
        self.command(0xF1)
        self.command(SSD1306_SETVCOMDETECT)
        self.command(0x40)
        self.command(SSD1306_DISPLAYALLON_RESUME)
        self.command(SSD1306_NORMALDISPLAY)
        self.command(SSD1306_DISPLAYON)
    
    def command(self, cmd):
        """Send command to display
        
        Args:
            cmd: Command byte
        """
        self.i2c.writeto(self.address, bytearray([0x80, cmd]))
    
    def data(self, buf):
        """Send data to display
        
        Args:
            buf: Data buffer
        """
        self.i2c.writeto(self.address, bytearray([0x40]) + buf)
    
    def show(self):
        """Update display with buffer contents"""
        self.command(SSD1306_SETLOWCOLUMN | 0x00)
        self.command(SSD1306_SETHIGHCOLUMN | 0x00)
        self.command(SSD1306_SETPAGEADDR | 0x00)
        
        for page in range(self.pages):
            self.command(SSD1306_SETPAGEADDR | page)
            self.command(SSD1306_SETLOWCOLUMN | 0x04)
            self.command(SSD1306_SETHIGHCOLUMN | 0x00)
            
            start = page * self.width
            end = start + self.width
            self.data(self._buffer[start:end])
    
    def fill(self, color=0):
        """Fill display with color
        
        Args:
            color: 0 for black, 1 for white
        """
        if color:
            self._buffer = bytearray([0xFF] * len(self._buffer))
        else:
            self._buffer = bytearray([0x00] * len(self._buffer))
    
    def pixel(self, x, y, color=1):
        """Set pixel at position
        
        Args:
            x: X coordinate
            y: Y coordinate
            color: 0 for black, 1 for white
        """
        if x < 0 or x >= self.width or y < 0 or y >= self.height:
            return
        
        page = y // 8
        bit = y % 8
        
        if color:
            self._buffer[page * self.width + x] |= (1 << bit)
        else:
            self._buffer[page * self.width + x] &= ~(1 << bit)
    
    def text(self, text, x, y, color=1):
        """Display text at position (basic 8x8 font)
        
        Args:
            text: Text string to display
            x: X coordinate
            y: Y coordinate
            color: 0 for black, 1 for white
        """
        # Simple 5x7 font data
        font = {
            ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
            'A': [0x7C, 0x82, 0x82, 0x82, 0x7C],
            'B': [0xFE, 0x92, 0x92, 0x92, 0x6C],
            'C': [0x7E, 0x80, 0x80, 0x80, 0x40],
            'D': [0xFE, 0x80, 0x80, 0x80, 0x7E],
            'E': [0xFE, 0x92, 0x92, 0x92, 0x82],
            'F': [0xFE, 0x90, 0x90, 0x90, 0x80],
            'G': [0x7E, 0x80, 0x86, 0x82, 0x7C],
            'H': [0xFE, 0x10, 0x10, 0x10, 0xFE],
            'I': [0x00, 0x82, 0xFE, 0x82, 0x00],
            'J': [0x00, 0x80, 0x80, 0x80, 0x7E],
            'K': [0xFE, 0x10, 0x28, 0x44, 0x82],
            'L': [0xFE, 0x80, 0x80, 0x80, 0x80],
            'M': [0xFE, 0x04, 0x18, 0x04, 0xFE],
            'N': [0xFE, 0x08, 0x10, 0x20, 0xFE],
            'O': [0x7C, 0x82, 0x82, 0x82, 0x44],
            'P': [0xFE, 0x90, 0x90, 0x90, 0x60],
            'Q': [0x7C, 0x82, 0xA2, 0x42, 0xBC],
            'R': [0xFE, 0x90, 0xD0, 0x28, 0xC6],
            'S': [0x64, 0x92, 0x92, 0x92, 0x4C],
            'T': [0x00, 0xFE, 0x82, 0x82, 0x00],
            'U': [0x7E, 0x80, 0x80, 0x80, 0x7E],
            'V': [0x3E, 0x40, 0x80, 0x40, 0x3E],
            'W': [0xFE, 0x40, 0x20, 0x40, 0xFE],
            'X': [0xC6, 0x28, 0x10, 0x28, 0xC6],
            'Y': [0x06, 0x08, 0xF0, 0x08, 0x06],
            'Z': [0xC2, 0xA2, 0x92, 0x8A, 0x86],
            '0': [0x7C, 0x86, 0x8A, 0x92, 0x7C],
            '1': [0x00, 0x84, 0xFE, 0x80, 0x00],
            '2': [0xC4, 0xA2, 0x92, 0x92, 0x8C],
            '3': [0x44, 0x82, 0x92, 0x92, 0x6C],
            '4': [0x30, 0x28, 0x24, 0xFE, 0x20],
            '5': [0x4E, 0x92, 0x92, 0x92, 0xE2],
            '6': [0x78, 0x94, 0x92, 0x92, 0x60],
            '7': [0x02, 0xE2, 0x12, 0x0A, 0x06],
            '8': [0x6C, 0x92, 0x92, 0x92, 0x6C],
            '9': [0x0C, 0x92, 0x92, 0x52, 0x3C],
            '.': [0x00, 0x00, 0x00, 0x00, 0x80],
            ':': [0x00, 0x28, 0x00, 0x00, 0x00],
            ',': [0x00, 0x80, 0x40, 0x20, 0x00],
            '-': [0x10, 0x10, 0x10, 0x10, 0x10],
            'n': [0x00, 0xE0, 0x10, 0x10, 0xE0],
            'a': [0x20, 0xA8, 0xA8, 0xA8, 0xF8],
            'm': [0xE0, 0x50, 0x50, 0x50, 0xF8],
            'l': [0x80, 0xFE, 0x80, 0x80, 0x80],
            'o': [0x78, 0x84, 0x84, 0x84, 0x78],
            'e': [0x78, 0xA4, 0xA4, 0xA4, 0x48],
            'r': [0x00, 0xE0, 0x10, 0x10, 0x10],
            't': [0x10, 0xFC, 0x90, 0x90, 0x90],
            'i': [0x10, 0x00, 0x10, 0x10, 0x10],
            's': [0x48, 0xA8, 0xA8, 0xA8, 0x40],
            'd': [0x18, 0xA8, 0xA8, 0xA8, 0xF8],
            'f': [0x04, 0xFC, 0x10, 0x10, 0x10],
            'g': [0x08, 0xF4, 0xA8, 0xA8, 0x78],
            'h': [0xFE, 0x10, 0x10, 0x10, 0xE0],
            'p': [0x00, 0xF8, 0xA8, 0xA8, 0xA8],
            'u': [0x18, 0xA8, 0xA8, 0xA8, 0x78],
            'y': [0x08, 0xF8, 0xA8, 0xA8, 0x78],
        }
        
        for char in text:
            if char in font:
                char_data = font[char]
                for col in range(5):
                    col_data = char_data[col]
                    for row in range(7):
                        if color:
                            if col_data & (1 << row):
                                self.pixel(x + col, y + row, 1)
                        else:
                            if col_data & (1 << row):
                                self.pixel(x + col, y + row, 0)
            x += 6
    
    def clear(self):
        """Clear the display"""
        self.fill(0)
    
    def hline(self, x, y, length, color=1):
        """Draw horizontal line
        
        Args:
            x: Starting X coordinate
            y: Y coordinate
            length: Line length
            color: 0 for black, 1 for white
        """
        for i in range(length):
            if x + i < self.width:
                self.pixel(x + i, y, color)
    
    def vline(self, x, y, length, color=1):
        """Draw vertical line
        
        Args:
            x: X coordinate
            y: Starting Y coordinate
            length: Line length
            color: 0 for black, 1 for white
        """
        for i in range(length):
            if y + i < self.height:
                self.pixel(x, y + i, color)
    
    def rect(self, x, y, width, height, color=1):
        """Draw rectangle
        
        Args:
            x: Starting X coordinate
            y: Starting Y coordinate
            width: Rectangle width
            height: Rectangle height
            color: 0 for black, 1 for white
        """
        self.hline(x, y, width, color)
        self.hline(x, y + height - 1, width, color)
        self.vline(x, y, height, color)
        self.vline(x + width - 1, y, height, color)
    
    def fill_rect(self, x, y, width, height, color=1):
        """Fill rectangle
        
        Args:
            x: Starting X coordinate
            y: Starting Y coordinate
            width: Rectangle width
            height: Rectangle height
            color: 0 for black, 1 for white
        """
        for i in range(height):
            self.hline(x, y + i, width, color)


# SSD1306_MEMORYMODE constant
SSD1306_MEMORYMODE = 0x20


def create_ssd1306(sda=21, scl=22, freq=400000, width=128, height=64, address=0x3C):
    """Create SSD1306 instance with default settings
    
    Args:
        sda: GPIO pin for SDA
        scl: GPIO pin for SCL
        freq: I2C frequency
        width: Display width
        height: Display height
        address: I2C address
        
    Returns:
        SSD1306 instance
    """
    i2c = machine.I2C(0, sda=machine.Pin(sda), scl=machine.Pin(scl), freq=freq)
    return SSD1306(width, height, i2c, address)
