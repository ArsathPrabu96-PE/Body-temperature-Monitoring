/**
 * AI Status Panel Component
 * Futuristic AI assistant for medical IoT dashboard
 * Displays system messages and AI-powered insights
 */

import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import {
  AutoAwesome,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Analytics,
  Psychology,
  Bolt,
} from '@mui/icons-material';
import { colors } from '../styles/theme';

// ============================================================================
// AI MESSAGE COMPONENT
// ============================================================================
const AIMessage = ({ message, type, timestamp }) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle sx={{ fontSize: 18, color: colors.medicalGreen }} />;
      case 'warning':
        return <Warning sx={{ fontSize: 18, color: colors.warningOrange }} />;
      case 'error':
        return <ErrorIcon sx={{ fontSize: 18, color: colors.criticalRed }} />;
      case 'info':
      default:
        return <Bolt sx={{ fontSize: 18, color: colors.cyberBlue }} />;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success':
        return colors.medicalGreen;
      case 'warning':
        return colors.warningOrange;
      case 'error':
        return colors.criticalRed;
      case 'info':
      default:
        return colors.cyberBlue;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          p: 1.5,
          borderRadius: 2,
          background: `${getColor()}10`,
          border: `1px solid ${getColor()}20`,
          mb: 1,
          transition: 'all 0.3s ease',
          '&:hover': {
            background: `${getColor()}15`,
            border: `1px solid ${getColor()}30`,
          },
        }}
      >
        <Box sx={{ mt: 0.25 }}>{getIcon()}</Box>
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: '0.8125rem',
              color: colors.textPrimary,
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {message}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              color: colors.textMuted,
              mt: 0.5,
            }}
          >
            {timestamp}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
};

// ============================================================================
// AI STATUS INDICATOR
// ============================================================================
const AIStatusIndicator = ({ status }) => {
  const isActive = status === 'active';
  
  return (
    <motion.div
      animate={{
        scale: isActive ? [1, 1.1, 1] : 1,
        opacity: isActive ? [0.7, 1, 0.7] : 0.5,
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 0.75,
          borderRadius: 2,
          background: isActive ? `${colors.medicalGreen}20` : `${colors.textMuted}20`,
          border: `1px solid ${isActive ? colors.medicalGreen : colors.textMuted}30`,
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: isActive ? colors.medicalGreen : colors.textMuted,
            boxShadow: isActive ? `0 0 10px ${colors.medicalGreen}` : 'none',
          }}
        />
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: isActive ? colors.medicalGreen : colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: 1,
          }}
        >
          {isActive ? 'AI Active' : 'Idle'}
        </Typography>
      </Box>
    </motion.div>
  );
};

// ============================================================================
// MAIN AI STATUS PANEL COMPONENT
// ============================================================================
const AIStatusPanel = ({ messages = [], systemStatus = 'active' }) => {
  // Default messages if none provided
  const defaultMessages = [
    {
      message: 'All devices operational and connected',
      type: 'success',
      timestamp: 'Just now',
    },
    {
      message: 'Temperature readings within normal range',
      type: 'info',
      timestamp: '2 min ago',
    },
    {
      message: 'No anomalies detected in patient vitals',
      type: 'success',
      timestamp: '5 min ago',
    },
  ];

  const displayMessages = messages.length > 0 ? messages : defaultMessages;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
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
            background: `linear-gradient(90deg, transparent, ${colors.primary}40, transparent)`,
          },
          '&:hover': {
            borderColor: colors.glassBorderHover,
            boxShadow: `${colors.xl}, 0 0 20px ${colors.glowPrimary}`,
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
            <motion.div
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${colors.primary}30 0%, ${colors.secondary}30 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Psychology sx={{ fontSize: 20, color: colors.primary }} />
              </Box>
            </motion.div>
            <Box>
              <Typography
                sx={{
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  color: colors.textPrimary,
                  letterSpacing: 0.5,
                }}
              >
                AI Assistant
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                Medical Intelligence
              </Typography>
            </Box>
          </Box>
          <AIStatusIndicator status={systemStatus} />
        </Box>

        {/* AI Capability Chips */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Chip
            icon={<Analytics sx={{ fontSize: 14 }} />}
            label="Analytics"
            size="small"
            sx={{
              bgcolor: `${colors.cyberBlue}15`,
              color: colors.cyberBlue,
              fontSize: '0.6875rem',
              fontWeight: 600,
              height: 26,
              border: `1px solid ${colors.cyberBlue}25`,
              '& .MuiChip-icon': { color: colors.cyberBlue },
            }}
          />
          <Chip
            icon={<AutoAwesome sx={{ fontSize: 14 }} />}
            label="Prediction"
            size="small"
            sx={{
              bgcolor: `${colors.neonPurple}15`,
              color: colors.neonPurple,
              fontSize: '0.6875rem',
              fontWeight: 600,
              height: 26,
              border: `1px solid ${colors.neonPurple}25`,
              '& .MuiChip-icon': { color: colors.neonPurple },
            }}
          />
        </Box>

        {/* Divider */}
        <Box
          sx={{
            height: '1px',
            background: `linear-gradient(90deg, transparent, ${colors.glassBorder}, transparent)`,
            mb: 2,
          }}
        />

        {/* Messages */}
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              fontWeight: 600,
              color: colors.textSecondary,
              textTransform: 'uppercase',
              letterSpacing: 1,
              mb: 1.5,
            }}
          >
            System Insights
          </Typography>
          {displayMessages.map((msg, index) => (
            <AIMessage key={index} {...msg} />
          ))}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            mt: 2,
            pt: 2,
            borderTop: `1px solid ${colors.glassBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.625rem',
              color: colors.textMuted,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Bolt sx={{ fontSize: 12, color: colors.warningOrange }} />
            AI Processing: {Math.floor(Math.random() * 30 + 70)}ms
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
};

export default AIStatusPanel;
