/**
 * Temperature Comparison Component
 * Shows previous vs latest temperature reading with trend indicators
 * Modern, trendy design with glassmorphism effects
 */

import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  TrendingFlat,
  HelpOutline
} from '@mui/icons-material';

const TemperatureComparison = ({ comparison }) => {
  // Handle null/undefined comparison
  if (!comparison) {
    return (
      <Paper
        sx={{
          p: 2.5,
          background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
          backdropFilter: 'blur(12px)',
          borderRadius: 2.5,
          border: '1px solid rgba(99, 102, 241, 0.15)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          height: '100%',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: '#64748b' }} />
          <Typography variant="subtitle1" sx={{ color: '#94a3b8', fontWeight: 600, letterSpacing: '0.5px' }}>
            Temperature Trend
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: '#64748b', textAlign: 'center', py: 3 }}>
          No comparison data
        </Typography>
      </Paper>
    );
  }

  const { temperature, new_temperature, difference, trend } = comparison;

  // Get trend icon and color
  const getTrendInfo = () => {
    switch (trend) {
      case 'increased':
        return { 
          icon: <TrendingUp sx={{ fontSize: 22 }} />, 
          color: '#ef4444',
          bgColor: 'rgba(239, 68, 54, 0.15)',
          label: 'INCREASED',
        };
      case 'decreased':
        return { 
          icon: <TrendingDown sx={{ fontSize: 22 }} />, 
          color: '#3b82f6',
          bgColor: 'rgba(59, 130, 246, 0.15)',
          label: 'DECREASED',
        };
      case 'stable':
        return { 
          icon: <TrendingFlat sx={{ fontSize: 22 }} />, 
          color: '#10b981',
          bgColor: 'rgba(16, 185, 129, 0.15)',
          label: 'STABLE',
        };
      case 'first':
        return { 
          icon: <HelpOutline sx={{ fontSize: 22 }} />, 
          color: '#f59e0b',
          bgColor: 'rgba(245, 158, 11, 0.15)',
          label: 'FIRST READING',
        };
      default:
        return { 
          icon: <HelpOutline sx={{ fontSize: 22 }} />, 
          color: '#64748b',
          bgColor: 'rgba(100, 116, 139, 0.15)',
          label: 'WAITING',
        };
    }
  };

  const trendInfo = getTrendInfo();
  const tempColor = new_temperature >= 38 ? '#ef4444' : new_temperature >= 37.5 ? '#f59e0b' : '#10b981';

  return (
    <Paper
      sx={{
        p: 2.5,
        background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
        backdropFilter: 'blur(12px)',
        borderRadius: 2.5,
        border: '1px solid rgba(99, 102, 241, 0.15)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        height: '100%',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: trendInfo.color, boxShadow: `0 0 10px ${trendInfo.color}` }} />
        <Typography variant="subtitle1" sx={{ color: '#f1f5f9', fontWeight: 600, letterSpacing: '0.5px' }}>
          Temperature Trend
        </Typography>
      </Box>

      {/* Previous Reading */}
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: '#64748b', mb: 0.5, display: 'block', letterSpacing: '0.5px' }}>
            Previous
          </Typography>
          <Typography sx={{ color: '#94a3b8', fontWeight: 600, fontSize: '1.25rem' }}>
            {temperature !== null ? `${temperature.toFixed(1)}°C` : '--.-°C'}
          </Typography>
        </Box>
      </motion.div>

      {/* Current/New Reading */}
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: '#64748b', mb: 0.5, display: 'block', letterSpacing: '0.5px' }}>
            Current
          </Typography>
          <Typography 
            sx={{ 
              color: tempColor,
              fontWeight: 700,
              fontSize: '1.5rem',
              textShadow: `0 0 20px ${tempColor}66`,
            }}
          >
            {new_temperature !== null ? `${new_temperature.toFixed(1)}°C` : '--.-°C'}
          </Typography>
        </Box>
      </motion.div>

      {/* Difference and Trend */}
      {difference !== null && difference !== undefined && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              p: 1.5,
              borderRadius: 2,
              backgroundColor: trendInfo.bgColor,
              border: `1px solid ${trendInfo.color}30`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ color: trendInfo.color }}>{trendInfo.icon}</Box>
              <Typography sx={{ color: trendInfo.color, fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.5px' }}>
                {trendInfo.label}
              </Typography>
            </Box>
            <Typography sx={{ color: trendInfo.color, fontWeight: 700, fontSize: '1rem' }}>
              {difference > 0 ? '+' : ''}{difference.toFixed(2)}°C
            </Typography>
          </Box>
        </motion.div>
      )}

      {/* First reading indicator */}
      {trend === 'first' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: 1,
              p: 1.5,
              borderRadius: 2,
              backgroundColor: trendInfo.bgColor,
              border: `1px solid ${trendInfo.color}30`,
              mt: 1,
            }}
          >
            <Box sx={{ color: trendInfo.color }}>{trendInfo.icon}</Box>
            <Typography sx={{ color: trendInfo.color, fontWeight: 600, fontSize: '0.75rem', textAlign: 'center' }}>
              First Reading
            </Typography>
          </Box>
        </motion.div>
      )}
    </Paper>
  );
};

export default TemperatureComparison;
