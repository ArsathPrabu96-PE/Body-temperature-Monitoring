/**
 * Live Chart Component
 * Enhanced real-time temperature line chart using Recharts
 * Modern futuristic design with glassmorphism effects and glowing elements
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
} from 'recharts';
import { motion } from 'framer-motion';
import config from '../config';
import { colors } from '../styles/theme';

const LiveChart = ({ data = [], height = 285 }) => {
  const { TEMPERATURE_THRESHOLDS } = config;
  
  // Format data for chart
  const chartData = data.map((item, index) => ({
    ...item,
    time: new Date(item.timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    index,
  }));

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const temp = payload[0].value;
      const getColor = () => {
        if (temp >= TEMPERATURE_THRESHOLDS.FEVER) return colors.criticalRed;
        if (temp >= TEMPERATURE_THRESHOLDS.NORMAL_MAX) return colors.warningOrange;
        return colors.medicalGreen;
      };
      
      return (
        <Box
          sx={{
            background: colors.backgroundLight,
            backdropFilter: 'blur(12px)',
            border: `1px solid ${getColor()}`,
            borderRadius: 2,
            p: 1.5,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          }}
        >
          <Typography sx={{ fontSize: '0.6875rem', color: colors.textMuted, mb: 0.5 }}>
            {label}
          </Typography>
          <Typography
            sx={{
              fontSize: '1rem',
              fontWeight: 700,
              color: getColor(),
              fontFamily: '"Orbitron", monospace',
            }}
          >
            {temp ? temp.toFixed(1) : '--'}°C
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box
        sx={{
          height: '100%',
          background: colors.glassBg,
          backdropFilter: 'blur(12px)',
          border: `1px solid ${colors.glassBorder}`,
          borderRadius: 4,
          overflow: 'hidden',
          position: 'relative',
          p: 2.5,
        }}
      >
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              boxShadow: [
                `0 0 8px ${colors.medicalGreen}`,
                `0 0 16px ${colors.medicalGreen}`,
                `0 0 8px ${colors.medicalGreen}`,
              ],
            }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: colors.medicalGreen,
              }}
            />
          </motion.div>
          <Typography
            sx={{
              fontSize: '0.875rem',
              fontWeight: 700,
              color: colors.textPrimary,
              letterSpacing: '0.5px',
            }}
          >
            Live Temperature
          </Typography>
          <Box
            sx={{
              ml: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              background: `${colors.medicalGreen}15`,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.625rem',
                fontWeight: 600,
                color: colors.medicalGreen,
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              Live
            </Typography>
          </Box>
        </Box>
        
        {/* Chart */}
        <Box sx={{ width: '100%', height: height - 40 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 20, left: -5, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <CartesianGrid 
                strokeDasharray="2 4" 
                stroke={`${colors.textMuted}15`}
                vertical={false} 
              />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: colors.textMuted }}
                stroke={colors.textMuted}
                tickLine={false}
              />
              <YAxis 
                domain={[30, 44]}
                tick={{ fontSize: 10, fill: colors.textMuted }}
                stroke={colors.textMuted}
                tickLine={false}
                tickFormatter={(value) => `${value}°`}
              />
              <Tooltip content={<CustomTooltip />} />
              
              <ReferenceLine 
                y={TEMPERATURE_THRESHOLDS.NORMAL_MAX} 
                stroke={colors.medicalGreen} 
                strokeDasharray="4 6"
                strokeOpacity={0.3}
              />
              <ReferenceLine 
                y={TEMPERATURE_THRESHOLDS.FEVER} 
                stroke={colors.criticalRed} 
                strokeDasharray="4 6"
                strokeOpacity={0.3}
              />
              
              <Area
                type="monotone"
                dataKey="temperature"
                stroke="none"
                fill="url(#colorTemp)"
                fillOpacity={0.3}
              />
              
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#0ea5e9"
                strokeWidth={3}
                dot={{ 
                  fill: '#0ea5e9', 
                  strokeWidth: 0, 
                  r: 4,
                }}
                activeDot={{ 
                  r: 7, 
                  fill: '#22d3ee', 
                  stroke: '#fff', 
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={400}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
        
        {/* Legend */}
        <Box sx={{ display: 'flex', gap: 3, mt: 1, justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 20, height: 2, background: colors.medicalGreen, opacity: 0.5, borderRadius: 1 }} />
            <Typography sx={{ fontSize: '0.625rem', color: colors.textMuted }}>Normal Max</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 20, height: 2, background: colors.criticalRed, opacity: 0.5, borderRadius: 1 }} />
            <Typography sx={{ fontSize: '0.625rem', color: colors.textMuted }}>Fever</Typography>
          </Box>
        </Box>
        
        {data.length === 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
            }}
          >
            <Typography sx={{ color: colors.textMuted, fontSize: '0.875rem' }}>
              Waiting for data...
            </Typography>
          </Box>
        )}
      </Box>
    </motion.div>
  );
};

export default LiveChart;
