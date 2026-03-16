/**
 * Notification Bell Component
 * Animated notification indicator with micro-interactions
 * Features: bounce animation, glow effect, badge counter
 */

import React, { useState } from 'react';
import { Box, Typography, Badge, IconButton, Menu, MenuItem } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Notifications,
  Warning,
  Error as ErrorIcon,
  Info,
  CheckCircle,
  Close,
} from '@mui/icons-material';
import { colors } from '../styles/theme';

// ============================================================================
// NOTIFICATION ITEM COMPONENT
// ============================================================================
const NotificationItem = ({ notification, onDismiss }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'warning':
        return <Warning sx={{ fontSize: 18, color: colors.warningOrange }} />;
      case 'error':
        return <ErrorIcon sx={{ fontSize: 18, color: colors.criticalRed }} />;
      case 'success':
        return <CheckCircle sx={{ fontSize: 18, color: colors.medicalGreen }} />;
      default:
        return <Info sx={{ fontSize: 18, color: colors.cyberBlue }} />;
    }
  };

  const getColor = () => {
    switch (notification.type) {
      case 'warning':
        return colors.warningOrange;
      case 'error':
        return colors.criticalRed;
      case 'success':
        return colors.medicalGreen;
      default:
        return colors.cyberBlue;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50, height: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          p: 1.5,
          borderRadius: 2,
          background: colors.glassBg,
          border: `1px solid ${getColor()}20`,
          mb: 1,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            background: getColor(),
          },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            {getIcon()}
            <Typography
              sx={{
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: colors.textPrimary,
              }}
            >
              {notification.title}
            </Typography>
          </Box>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.textSecondary,
              pl: 3.5,
            }}
          >
            {notification.message}
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={() => onDismiss(notification.id)}
          sx={{
            opacity: 0.6,
            '&:hover': { opacity: 1 },
            p: 0.5,
          }}
        >
          <Close sx={{ fontSize: 14 }} />
        </IconButton>
      </Box>
    </motion.div>
  );
};

// ============================================================================
// MAIN NOTIFICATION BELL COMPONENT
// ============================================================================
const NotificationBell = ({ notifications = [] }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  
  // Default notifications
  const defaultNotifications = [
    {
      id: 1,
      type: 'warning',
      title: 'High Temperature Alert',
      message: 'Patient John Doe recorded 38.5°C',
    },
    {
      id: 2,
      type: 'info',
      title: 'Device Connected',
      message: 'ESP32_TEMP002 is now online',
    },
    {
      id: 3,
      type: 'success',
      title: 'Data Sync Complete',
      message: 'All patient data backed up',
    },
  ];

  const displayNotifications = notifications.length > 0 ? notifications : defaultNotifications;
  const unreadCount = displayNotifications.length;

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setIsOpen(false);
  };

  const handleDismiss = (id) => {
    // In real app, you'd update state here
    console.log('Dismiss notification:', id);
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <IconButton
          onClick={handleClick}
          sx={{
            bgcolor: colors.glassBg,
            border: `1px solid ${colors.glassBorder}`,
            borderRadius: 2,
            p: 1,
            transition: 'all 0.3s ease',
            '&:hover': {
              bgcolor: colors.glassBgHover,
              borderColor: colors.primary,
              boxShadow: `0 0 20px ${colors.glowPrimary}`,
            },
          }}
        >
          <Badge
            badgeContent={unreadCount}
            color="error"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.625rem',
                fontWeight: 700,
                minWidth: 18,
                height: 18,
                animation: unreadCount > 0 ? 'pulse 2s infinite' : 'none',
              },
            }}
          >
            <motion.div
              animate={{
                rotate: isOpen ? [0, -10, 10, 0] : 0,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              <Notifications
                sx={{
                  fontSize: 22,
                  color: isOpen ? colors.primary : colors.textPrimary,
                }}
              />
            </motion.div>
          </Badge>
        </IconButton>
      </motion.div>

      {/* Dropdown Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            bgcolor: colors.backgroundLight,
            border: `1px solid ${colors.glassBorder}`,
            borderRadius: 3,
            boxShadow: `${colors.xl}, 0 0 40px ${colors.glowPrimary}`,
            minWidth: 320,
            maxHeight: 400,
            mt: 1,
            p: 1,
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1.5,
            mb: 1,
            borderBottom: `1px solid ${colors.glassBorder}`,
          }}
        >
          <Typography
            sx={{
              fontSize: '0.875rem',
              fontWeight: 700,
              color: colors.textPrimary,
            }}
          >
            Notifications
          </Typography>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.textMuted,
              cursor: 'pointer',
              '&:hover': { color: colors.primary },
            }}
            onClick={handleClose}
          >
            Mark all read
          </Typography>
        </Box>

        {/* Notifications List */}
        <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
          <AnimatePresence>
            {displayNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onDismiss={handleDismiss}
              />
            ))}
          </AnimatePresence>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            pt: 1.5,
            mt: 1,
            borderTop: `1px solid ${colors.glassBorder}`,
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.primary,
              cursor: 'pointer',
              fontWeight: 600,
              '&:hover': { textDecoration: 'underline' },
            }}
            onClick={handleClose}
          >
            View All Notifications
          </Typography>
        </Box>
      </Menu>

      {/* Glow animation for bell when notifications exist */}
      {unreadCount > 0 && (
        <motion.div
          animate={{
            boxShadow: [
              `0 0 5px ${colors.criticalRed}40`,
              `0 0 15px ${colors.criticalRed}60`,
              `0 0 5px ${colors.criticalRed}40`,
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: colors.criticalRed,
          }}
        />
      )}
    </Box>
  );
};

export default NotificationBell;
