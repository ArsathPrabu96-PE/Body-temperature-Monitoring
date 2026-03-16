/**
 * Activity Feed Component
 * Real-time activity stream for medical IoT dashboard
 * Shows recent patient activities, device events, and system updates
 */

import React from 'react';
import { Box, Typography, Avatar, Chip } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Thermostat,
  Person,
  DeviceHub,
  Warning,
  CheckCircle,
  Sync,
  CloudUpload,
  Notifications,
  AccessTime,
} from '@mui/icons-material';
import { colors } from '../styles/theme';

// ============================================================================
// ACTIVITY ITEM COMPONENT
// ============================================================================
const ActivityItem = ({ activity, index }) => {
  const getIcon = () => {
    switch (activity.type) {
      case 'temperature':
        return <Thermostat sx={{ fontSize: 16, color: colors.criticalRed }} />;
      case 'patient':
        return <Person sx={{ fontSize: 16, color: colors.primary }} />;
      case 'device':
        return <DeviceHub sx={{ fontSize: 16, color: colors.cyberBlue }} />;
      case 'alert':
        return <Warning sx={{ fontSize: 16, color: colors.warningOrange }} />;
      case 'success':
        return <CheckCircle sx={{ fontSize: 16, color: colors.medicalGreen }} />;
      case 'sync':
        return <Sync sx={{ fontSize: 16, color: colors.neonPurple }} />;
      case 'upload':
        return <CloudUpload sx={{ fontSize: 16, color: colors.neonCyan }} />;
      default:
        return <Notifications sx={{ fontSize: 16, color: colors.textSecondary }} />;
    }
  };

  const getColor = () => {
    switch (activity.type) {
      case 'temperature':
        return colors.criticalRed;
      case 'patient':
        return colors.primary;
      case 'device':
        return colors.cyberBlue;
      case 'alert':
        return colors.warningOrange;
      case 'success':
        return colors.medicalGreen;
      case 'sync':
        return colors.neonPurple;
      case 'upload':
        return colors.neonCyan;
      default:
        return colors.textSecondary;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          p: 1.5,
          borderRadius: 2,
          background: colors.glassBg,
          border: `1px solid transparent`,
          mb: 1,
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          '&:hover': {
            background: colors.glassBgHover,
            border: `${getColor()}20`,
            transform: 'translateX(4px)',
          },
        }}
      >
        {/* Icon */}
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.5,
            background: `${getColor()}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {getIcon()}
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography
              sx={{
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: colors.textPrimary,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {activity.title}
            </Typography>
            {activity.badge && (
              <Chip
                label={activity.badge}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.5625rem',
                  fontWeight: 600,
                  bgcolor: `${getColor()}20`,
                  color: getColor(),
                }}
              />
            )}
          </Box>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.textSecondary,
              lineHeight: 1.4,
            }}
          >
            {activity.description}
          </Typography>
        </Box>

        {/* Time */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            flexShrink: 0,
          }}
        >
          <AccessTime sx={{ fontSize: 12, color: colors.textMuted }} />
          <Typography
            sx={{
              fontSize: '0.625rem',
              color: colors.textMuted,
              whiteSpace: 'nowrap',
            }}
          >
            {activity.time}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
};

// ============================================================================
// STATS ROW COMPONENT
// ============================================================================
const StatsRow = ({ stats }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 1.5,
      mb: 2,
      p: 1.5,
      borderRadius: 2,
      background: colors.glassBg,
      border: `1px solid ${colors.glassBorder}`,
    }}
  >
    {stats.map((stat, index) => (
      <Box key={index} sx={{ textAlign: 'center' }}>
        <Typography
          sx={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: stat.color,
            fontFamily: '"Orbitron", monospace',
          }}
        >
          {stat.value}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.5625rem',
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {stat.label}
        </Typography>
      </Box>
    ))}
  </Box>
);

// ============================================================================
// MAIN ACTIVITY FEED COMPONENT
// ============================================================================
const ActivityFeed = ({ activities = [] }) => {
  // Default activities if none provided
  const defaultActivities = [
    {
      type: 'temperature',
      title: 'Temperature Reading',
      description: 'John Doe - 36.7°C recorded',
      time: 'Just now',
      badge: 'Normal',
    },
    {
      type: 'patient',
      title: 'New Patient',
      description: 'Sarah Wilson registered',
      time: '2 min ago',
    },
    {
      type: 'device',
      title: 'Device Connected',
      description: 'ESP32_TEMP001 online',
      time: '5 min ago',
      badge: 'Active',
    },
    {
      type: 'sync',
      title: 'Data Sync',
      description: 'Cloud backup completed',
      time: '8 min ago',
    },
    {
      type: 'upload',
      title: 'Report Generated',
      description: 'Daily summary exported',
      time: '12 min ago',
    },
    {
      type: 'success',
      title: 'System Check',
      description: 'All systems operational',
      time: '15 min ago',
      badge: 'OK',
    },
  ];

  const defaultStats = [
    { value: '24', label: 'Events', color: colors.primary },
    { value: '98%', label: 'Uptime', color: colors.medicalGreen },
    { value: '12', label: 'Devices', color: colors.cyberBlue },
  ];

  const displayActivities = activities.length > 0 ? activities : defaultActivities;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          p: 2.5,
          borderRadius: 4,
          background: `linear-gradient(135deg, ${colors.glassBg} 0%, ${colors.backgroundCard} 100%)`,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${colors.glassBorder}`,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: `linear-gradient(90deg, transparent, ${colors.secondary}40, transparent)`,
          },
          '&:hover': {
            borderColor: colors.glassBorderHover,
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                p: 1,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${colors.secondary}30 0%, ${colors.neonPink}30 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sync sx={{ fontSize: 20, color: colors.secondary }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  color: colors.textPrimary,
                  letterSpacing: 0.5,
                }}
              >
                Activity Feed
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  color: colors.textSecondary,
                }}
              >
                Real-time Updates
              </Typography>
            </Box>
          </Box>
          <Chip
            label="Live"
            size="small"
            sx={{
              height: 22,
              fontSize: '0.625rem',
              fontWeight: 600,
              bgcolor: `${colors.medicalGreen}20`,
              color: colors.medicalGreen,
              border: `1px solid ${colors.medicalGreen}30`,
              '&::before': {
                content: '""',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: colors.medicalGreen,
                mr: 0.75,
                animation: 'pulse 2s infinite',
              },
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.5 },
              },
            }}
          />
        </Box>

        {/* Stats Row */}
        <StatsRow stats={defaultStats} />

        {/* Divider */}
        <Box
          sx={{
            height: '1px',
            background: `linear-gradient(90deg, transparent, ${colors.glassBorder}, transparent)`,
            mb: 2,
          }}
        />

        {/* Activity List */}
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <AnimatePresence>
            {displayActivities.slice(0, 8).map((activity, index) => (
              <ActivityItem key={index} activity={activity} index={index} />
            ))}
          </AnimatePresence>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            mt: 2,
            pt: 1.5,
            borderTop: `1px solid ${colors.glassBorder}`,
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.textMuted,
              cursor: 'pointer',
              transition: 'color 0.3s ease',
              '&:hover': {
                color: colors.primary,
              },
            }}
          >
            View All Activity →
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
};

export default ActivityFeed;
