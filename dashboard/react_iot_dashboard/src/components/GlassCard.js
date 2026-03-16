/**
 * Glass Card Component
 * Clean glassmorphism card with consistent padding and structure
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { designTokens } from '../styles/theme';

const { typography, colors, spacing, borderRadius } = designTokens;

// ============================================================================
// MAIN GLASS CARD COMPONENT
// ============================================================================
const GlassCard = ({
  children,
  hoverEffect = true,
  glowColor = colors.primary,
  title,
  icon,
  subtitle,
  action,
  padding = '24px',
  height = '100%',
  delay = 0,
  backgroundColor = null,
  cardStyle = 'default', // 'default', 'neon', 'sunset', 'ocean', 'purple', 'rose'
  onClick = null,
}) => {
  // Different color themes for cards
  const getCardTheme = () => {
    switch (cardStyle) {
      case 'neon':
        return {
          background: 'linear-gradient(145deg, rgba(34, 211, 238, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%)',
          glowColor: '#22d3ee',
          borderColor: 'rgba(34, 211, 238, 0.3)',
        };
      case 'sunset':
        return {
          background: 'linear-gradient(145deg, rgba(251, 146, 60, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%)',
          glowColor: '#fb923c',
          borderColor: 'rgba(251, 146, 60, 0.3)',
        };
      case 'ocean':
        return {
          background: 'linear-gradient(145deg, rgba(14, 165, 233, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%)',
          glowColor: '#0ea5e9',
          borderColor: 'rgba(14, 165, 233, 0.3)',
        };
      case 'purple':
        return {
          background: 'linear-gradient(145deg, rgba(139, 92, 246, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%)',
          glowColor: '#8b5cf6',
          borderColor: 'rgba(139, 92, 246, 0.3)',
        };
      case 'rose':
        return {
          background: 'linear-gradient(145deg, rgba(244, 114, 182, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%)',
          glowColor: '#f472b6',
          borderColor: 'rgba(244, 114, 182, 0.3)',
        };
      default:
        return {
          background: backgroundColor || colors.glassBg,
          glowColor: glowColor,
          borderColor: colors.glassBorder,
        };
    }
  };

  const theme = getCardTheme();
  const effectiveGlowColor = theme.glowColor || glowColor;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
      whileHover={
        hoverEffect
          ? {
              scale: 1.02,
              y: -4,
              transition: { duration: 0.25 },
            }
          : {}
      }
      style={{ height: '100%' }}
    >
      <Box
        onClick={onClick}
        sx={{
          height: height,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          p: padding,
          borderRadius: borderRadius.lg,
          background: theme.background,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${theme.borderColor}`,
          boxShadow: `0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px ${effectiveGlowColor}15`,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          cursor: hoverEffect ? 'pointer' : 'default',
          '&:hover': hoverEffect
            ? {
                boxShadow: `0 12px 40px rgba(0, 0, 0, 0.4), 0 0 40px ${effectiveGlowColor}30`,
                borderColor: `${effectiveGlowColor}50`,
                transform: 'translateY(-2px)',
              }
            : {},
        }}
      >
        {/* Animated gradient border effect */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(45deg, ${effectiveGlowColor}05, transparent, ${effectiveGlowColor}05)`,
            animation: 'shimmer 3s ease-in-out infinite',
            pointerEvents: 'none',
            '@keyframes shimmer': {
              '0%': { opacity: 0.3 },
              '50%': { opacity: 0.6 },
              '100%': { opacity: 0.3 },
            },
          }}
        />

        {/* Top glow line */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: `linear-gradient(90deg, transparent, ${effectiveGlowColor}60, ${effectiveGlowColor}40, transparent)`,
            animation: 'glowPulse 2s ease-in-out infinite',
            '@keyframes glowPulse': {
              '0%, 100%': { opacity: 0.6 },
              '50%': { opacity: 1 },
            },
          }}
        />

        {/* Header */}
        {(title || icon || subtitle || action) && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: spacing.sm,
              pb: spacing.sm,
              borderBottom: `1px solid ${colors.glassBorder}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {icon && (
                <Box
                  sx={{
                    p: '8px',
                    borderRadius: borderRadius.sm,
                    background: `${glowColor}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {React.cloneElement(icon, {
                    sx: { fontSize: 18, color: glowColor },
                  })}
                </Box>
              )}
              <Box>
                {title && (
                  <Typography
                    sx={{
                      ...typography.cardTitle,
                      color: colors.textPrimary,
                    }}
                  >
                    {title}
                  </Typography>
                )}
                {subtitle && (
                  <Typography
                    sx={{
                      ...typography.smallLabel,
                      color: colors.textSecondary,
                    }}
                  >
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Box>
            {action}
          </Box>
        )}

        {/* Content */}
        <Box sx={{ flex: 1 }}>{children}</Box>
      </Box>
    </motion.div>
  );
};

// ============================================================================
// STAT CARD VARIANT
// ============================================================================
export const StatCard = ({ value, label, icon, color = colors.primary, trend }) => (
  <GlassCard glowColor={color} padding={spacing.sm} delay={0}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <Box>
        <Typography
          sx={{
            fontFamily: typography.fontFamilyDigital,
            fontSize: '28px',
            fontWeight: 700,
            color: color,
          }}
        >
          {value}
        </Typography>
        <Typography
          sx={{
            ...typography.smallLabel,
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            mt: '4px',
          }}
        >
          {label}
        </Typography>
        {trend && (
          <Typography
            sx={{
              ...typography.smallLabel,
              color: trend > 0 ? colors.medicalGreen : colors.criticalRed,
              fontWeight: 600,
              mt: '4px',
            }}
          >
            {trend > 0 ? '+' : ''}{trend}% from last hour
          </Typography>
        )}
      </Box>
      {icon && (
        <Box
          sx={{
            p: '8px',
            borderRadius: borderRadius.sm,
            background: `${color}15`,
          }}
        >
          {React.cloneElement(icon, { sx: { fontSize: 24, color } })}
        </Box>
      )}
    </Box>
  </GlassCard>
);

export default GlassCard;
