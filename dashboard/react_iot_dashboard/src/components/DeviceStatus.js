/**
 * Device Status Component
 * Shows BLE connection status and device information
 */

import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { 
  Bluetooth, 
  BluetoothDisabled,
  Wifi,
  WifiOff,
  AccessTime,
  DeviceHub
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const DeviceStatus = ({ 
  isConnected = false, 
  deviceId = '', 
  lastSeen = null,
  deviceName = '' 
}) => {
  const formatLastSeen = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = Math.floor((now - new Date(date)) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Device Status
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Connection Status */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {isConnected ? (
                <Bluetooth sx={{ color: '#2196f3' }} />
              ) : (
                <BluetoothDisabled sx={{ color: 'text.disabled' }} />
              )}
              <Chip
                label={isConnected ? 'Connected' : 'Disconnected'}
                color={isConnected ? 'success' : 'default'}
                size="small"
                sx={{ fontWeight: 500 }}
              />
            </Box>

            {/* WiFi/BLE Status */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {isConnected ? (
                <Wifi sx={{ color: 'success.main' }} />
              ) : (
                <WifiOff sx={{ color: 'error.main' }} />
              )}
              <Typography variant="body2">
                {isConnected ? 'BLE Data Stream Active' : 'Waiting for connection'}
              </Typography>
            </Box>

            {/* Device Info */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DeviceHub sx={{ color: 'primary.main' }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Device ID
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {deviceId || 'Not connected'}
                </Typography>
              </Box>
            </Box>

            {/* Device Name */}
            {deviceName && (
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Device Name
                </Typography>
                <Typography variant="body1">
                  {deviceName}
                </Typography>
              </Box>
            )}

            {/* Last Seen */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTime sx={{ color: 'text.secondary', fontSize: 20 }} />
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Last Seen
                </Typography>
                <Typography variant="body1">
                  {formatLastSeen(lastSeen)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DeviceStatus;
