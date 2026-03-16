/**
 * Alert Panel Component
 * Shows fever alerts and temperature warnings
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, List, ListItem, ListItemIcon, ListItemText, Chip } from '@mui/material';
import { Error, CheckCircle, Thermostat } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import config from '../config';

const AlertPanel = ({ temperature, history = [] }) => {
  const { TEMPERATURE_THRESHOLDS } = config;
  
  // Get live timestamp for current reading
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  
  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  // Determine alert level
  const getAlertLevel = () => {
    if (temperature >= TEMPERATURE_THRESHOLDS.FEVER) return 'fever';
    if (temperature >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return 'warning';
    return 'normal';
  };

  const alertLevel = getAlertLevel();
  
  // Get recent fever readings from history
  const feverAlerts = history
    .filter(item => item.temperature >= TEMPERATURE_THRESHOLDS.FEVER)
    .slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card sx={{ 
        height: '100%', 
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
        backdropFilter: 'blur(10px)',
        border: alertLevel === 'fever' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(99, 102, 241, 0.2)',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
        borderRadius: 3,
        bgcolor: alertLevel === 'fever' ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
      }}>
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#f8fafc' }}>
              🔔 Temperature Alerts
            </Typography>
            <Chip 
              label={currentTime} 
              size="small" 
              sx={{ 
                bgcolor: 'rgba(99, 102, 241, 0.3)', 
                color: '#a5b4fc',
                fontWeight: 500,
                fontFamily: 'monospace',
              }}
            />
            {alertLevel === 'fever' && (
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Error sx={{ color: '#ef4444', fontSize: 24 }} />
              </motion.div>
            )}
          </Box>

          {/* Current Status */}
          <Box sx={{ mb: 3 }}>
            {alertLevel === 'fever' ? (
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <Box sx={{ 
                  p: 2.5, 
                  bgcolor: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  borderRadius: 2,
                  color: 'white',
                  textAlign: 'center',
                  boxShadow: '0 4px 20px rgba(239, 68, 68, 0.4)',
                }}>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    🚨 FEVER ALERT
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Temperature above {TEMPERATURE_THRESHOLDS.FEVER}°C
                  </Typography>
                </Box>
              </motion.div>
            ) : alertLevel === 'warning' ? (
              <Box sx={{ 
                p: 2.5, 
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                borderRadius: 2,
                color: 'white',
                textAlign: 'center',
                boxShadow: '0 4px 20px rgba(245, 158, 11, 0.4)',
              }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  ⚠️ ELEVATED
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Temperature slightly above normal
                </Typography>
              </Box>
            ) : (
              <Box sx={{ 
                p: 2.5, 
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                borderRadius: 2,
                color: 'white',
                textAlign: 'center',
                boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)',
              }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  ✅ NORMAL
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Temperature within healthy range
                </Typography>
              </Box>
            )}
          </Box>

          {/* Recent Alerts */}
          <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1 }}>
            📋 Recent Fever Readings
          </Typography>
          
          <List dense>
            <AnimatePresence>
              {feverAlerts.length > 0 ? (
                feverAlerts.map((alert, index) => (
                  <motion.div
                    key={alert.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ListItem sx={{ 
                      bgcolor: 'rgba(239, 68, 68, 0.15)', 
                      borderRadius: 2, 
                      mb: 1,
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                    }}>
                      <ListItemIcon>
                        <Thermostat sx={{ color: '#ef4444' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${alert.temperature.toFixed(1)}°C`}
                        secondary={new Date(alert.timestamp).toLocaleString()}
                        primaryTypographyProps={{ fontWeight: 600, color: '#ef4444' }}
                        secondaryTypographyProps={{ color: '#94a3b8' }}
                      />
                      <Chip 
                        label="Fever" 
                        size="small" 
                        sx={{ 
                          ml: 1,
                          bgcolor: '#ef4444',
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    </ListItem>
                  </motion.div>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  >
                    <CheckCircle sx={{ color: '#10b981', fontSize: 48, mb: 1 }} />
                  </motion.div>
                  <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 600 }}>
                    No fever alerts
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    All patients are healthy
                  </Typography>
                </Box>
              )}
            </AnimatePresence>
          </List>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AlertPanel;
