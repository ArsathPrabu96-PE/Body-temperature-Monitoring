# Python BLE SDK Dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies for BLE
RUN apt-get update && apt-get install -y \
    bluetooth \
    libbluetooth-dev \
    libudev-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY python_ble_sdk/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy SDK code
COPY python_ble_sdk/ /app/
COPY run_sdk.py /app/

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app
ENV API_BASE_URL=http://backend:8000

# Run SDK
CMD ["python", "/app/run_sdk.py"]
