/**
 * Temperature Gauge Component
 * Circular gauge showing current temperature with animated needle
 * Modern, trendy design with glassmorphism effects
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import config from '../config';

const TemperatureGauge = ({ temperature, size = 290 }) => {
  const { TEMPERATURE_THRESHOLDS } = config;
  
  // Handle null/undefined temperature - show placeholder
  if (temperature === null || temperature === undefined || isNaN(temperature)) {
    return (
      <Box
        sx={{
          position: 'relative',
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Glassmorphism background */}
        <Box
          sx={{
            position: 'absolute',
            width: size * 0.9,
            height: size * 0.9,
            borderRadius: '50%',
            background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.95))',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255,255,255,0.1)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
          }}
        />
        
        {/* Ring accent */}
        <Box
          sx={{
            position: 'absolute',
            width: size * 0.85,
            height: size * 0.85,
            borderRadius: '50%',
            border: '2px solid rgba(99, 102, 241, 0.15)',
          }}
        />
        
        {/* Center display - No Data */}
        <Box
          sx={{
            position: 'relative',
            textAlign: 'center',
            zIndex: 1,
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              color: 'rgba(148, 163, 184, 0.6)',
              fontSize: `${size * 0.16}px`,
              letterSpacing: '-1px',
            }}
          >
            --.-
          </Typography>
          <Typography
            sx={{
              color: 'rgba(148, 163, 184, 0.5)',
              fontWeight: 600,
              fontSize: `${size * 0.055}px`,
              mt: 0.5,
              letterSpacing: '2px',
            }}
          >
            NO DATA
          </Typography>
        </Box>
      </Box>
    );
  }
  
  // Determine color based on temperature
  const getColor = () => {
    if (temperature >= TEMPERATURE_THRESHOLDS.FEVER) return '#ef4444';
    if (temperature >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return '#f59e0b';
    return '#10b981';
  };
  
  // Get gradient based on temperature
  const getGradient = () => {
    if (temperature >= TEMPERATURE_THRESHOLDS.FEVER) return 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)';
    if (temperature >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
    return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
  };
  
  // Get glow color
  const getGlowColor = () => {
    if (temperature >= TEMPERATURE_THRESHOLDS.FEVER) return 'rgba(239, 68, 68, 0.4)';
    if (temperature >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return 'rgba(245, 158, 11, 0.4)';
    return 'rgba(16, 185, 129, 0.4)';
  };
  
  // Get status text
  const getStatusText = () => {
    if (temperature >= TEMPERATURE_THRESHOLDS.FEVER) return 'HIGH FEVER';
    if (temperature >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return 'ELEVATED';
    return 'NORMAL';
  };
  
  // Check if fever for glow effect
  const isFever = temperature >= TEMPERATURE_THRESHOLDS.FEVER;
  
  // Calculate percentage for gauge (30-44°C range)
  const minTemp = 30;
  const maxTemp = 44;
  const percentage = Math.min(100, Math.max(0, ((temperature - minTemp) / (maxTemp - minTemp)) * 100));
  
  // Calculate needle rotation (-90 to 90 degrees)
  const rotation = (percentage / 100) * 180 - 90;
  
  return (
    <Box
      sx={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Animated glow effect */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: size * 0.95,
            height: size * 0.95,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${getGlowColor()} 0%, transparent 70%)`,
            animation: isFever ? 'pulse 1.5s infinite' : 'none',
          }}
        />
      </motion.div>

      {/* Glassmorphism background */}
      <Box
        sx={{
          position: 'absolute',
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
          backdropFilter: 'blur(12px)',
          boxShadow: `
            0 10px 40px rgba(0, 0, 0, 0.5),
            inset 0 1px 2px rgba(255,255,255,0.1),
            0 0 60px ${getGlowColor()}
          `,
          border: '1px solid rgba(99, 102, 241, 0.25)',
        }}
      />
      
      {/* Outer ring */}
      <Box
        sx={{
          position: 'absolute',
          width: size * 0.88,
          height: size * 0.88,
          borderRadius: '50%',
          border: `2px solid ${getColor()}30`,
        }}
      />
      
      {/* Inner decorative ring */}
      <Box
        sx={{
          position: 'absolute',
          width: size * 0.82,
          height: size * 0.82,
          borderRadius: '50%',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      />
      
      {/* Arc segments */}
      {[...Array(12)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: size * 0.78,
            height: size * 0.78,
            borderRadius: '50%',
            border: '1px solid transparent',
            borderTopColor: i < (percentage / 100) * 12 ? getColor() : 'rgba(99, 102, 241, 0.1)',
            borderRightColor: i < (percentage / 100) * 12 ? getColor() : 'rgba(99, 102, 241, 0.05)',
            transform: `rotate(${i * 30}deg)`,
            opacity: 0.6,
          }}
        />
      ))}
      
      {/* Center display */}
      <Box
        sx={{
          position: 'relative',
          textAlign: 'center',
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.1 }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              background: getGradient(),
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: `${size * 0.24}px`,
              letterSpacing: '-2px',
              textShadow: 'none',
              filter: `drop-shadow(0 2px 10px ${getGlowColor()})`,
            }}
          >
            {temperature.toFixed(1)}
          </Typography>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Typography
            sx={{
              color: getColor(),
              fontWeight: 700,
              fontSize: `${size * 0.055}px`,
              px: 1.5,
              py: 0.5,
              mt: 0.75,
              borderRadius: '20px',
              backgroundColor: `${getColor()}15`,
              border: `1px solid ${getColor()}40`,
              display: 'inline-block',
              letterSpacing: '1px',
              textShadow: `0 0 20px ${getColor()}`,
              boxShadow: isFever ? `0 0 20px ${getGlowColor()}` : 'none',
              animation: isFever ? 'pulse 1.5s infinite' : 'none',
            }}
          >
            {getStatusText()}
          </Typography>
        </motion.div>
      </Box>
      
      {/* Needle */}
      <motion.div
        style={{
          position: 'absolute',
          width: '4px',
          height: size * 0.32,
          background: `linear-gradient(180deg, ${getColor()} 0%, ${getColor()}80 100%)`,
          bottom: '50%',
          left: 'calc(50% - 2px)',
          transformOrigin: 'bottom center',
          borderRadius: '2px',
          boxShadow: `0 0 15px ${getColor()}60`,
        }}
        animate={{ rotate: rotation }}
        transition={{ type: 'spring', stiffness: 80, damping: 12 }}
      />
      
      {/* Center dot with gradient */}
      <Box
        sx={{
          position: 'absolute',
          width: 14,
          height: 14,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${getColor()} 0%, ${getColor()}80 100%)`,
          boxShadow: `0 0 20px ${getColor()}80, 0 0 40px ${getColor()}40`,
          zIndex: 2,
        }}
      />
      
      {/* Scale markers - modern minimal */}
      {[30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44].map((temp, index) => {
        const markerColor = temp >= TEMPERATURE_THRESHOLDS.FEVER ? '#ef4444' : 
                           temp >= TEMPERATURE_THRESHOLDS.NORMAL_MAX ? '#f59e0b' : 'rgba(148, 163, 184, 0.5)';
        return (
          <Box
            key={temp}
            sx={{
              position: 'absolute',
              width: size * 0.88,
              height: size * 0.88,
            }}
          >
            <Typography
              sx={{
                position: 'absolute',
                fontSize: `${size * 0.045}px`,
                fontWeight: 600,
                color: markerColor,
                transform: `rotate(${(index * 22.5) - 90}deg) translateY(-${size * 0.42}px)`,
                transformOrigin: 'center',
                textShadow: `0 0 8px ${markerColor}40`,
              }}
            >
              {temp}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default TemperatureGauge;
