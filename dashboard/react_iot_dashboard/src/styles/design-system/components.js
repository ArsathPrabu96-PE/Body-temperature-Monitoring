/**
 * Component Library
 * Pre-built component styles and patterns for Body Temperature Monitoring Dashboard
 * Provides reusable component configurations with consistent design tokens
 * 
 * IMPORTANT: This module uses defensive fallbacks to prevent runtime errors
 * when design tokens are not fully loaded.
 */

import { COLORS, GRADIENTS } from './colors';
import { SPACING, SPACING_SCALE } from './spacing';
import { TYPOGRAPHY_SCALE, FONTS } from './typography';

// ============================================================================
// DEFENSIVE FALLBACKS - Ensure typography values are always available
// ============================================================================
const getTypography = (key, fallback = {}) => {
  return TYPOGRAPHY_SCALE?.[key] || fallback;
};

const getFontSize = (key, fallback = '14px') => {
  const typo = getTypography(key);
  return typo?.fontSize || fallback;
};

const getFontFamily = (key, fallback = FONTS?.primary || '"Inter", sans-serif') => {
  const typo = getTypography(key);
  return typo?.fontFamily || fallback;
};

const getFontWeight = (key, fallback = 400) => {
  const typo = getTypography(key);
  return typo?.fontWeight || fallback;
};

// ============================================================================
// CARD STYLES
// ============================================================================
export const CardStyles = {
  // Base glass card
  glass: {
    background: COLORS.glass.bg,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${COLORS.glass.border}`,
    borderRadius: SPACING.radius.lg,
    padding: SPACING.card.padding.md,
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    transition: 'all 0.3s ease',
    '&:hover': {
      border: COLORS.glass.borderHover,
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)',
    },
  },

  // Elevated card
  elevated: {
    background: COLORS.surface.elevated,
    borderRadius: SPACING.radius.lg,
    padding: SPACING.card.padding.md,
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
  },

  // Gradient card
  gradient: {
    background: GRADIENTS.cardGlass,
    borderRadius: SPACING.radius.lg,
    padding: SPACING.card.padding.md,
    border: `1px solid ${COLORS.glass.border}`,
  },

  // Interactive card
  interactive: {
    background: COLORS.glass.bg,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${COLORS.glass.border}`,
    borderRadius: SPACING.radius.lg,
    padding: SPACING.card.padding.md,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:hover': {
      border: COLORS.glass.borderHover,
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 40px rgba(99, 102, 241, 0.2)',
    },
    '&:active': {
      transform: 'translateY(0)',
    },
  },

  // Status card variants
  status: {
    normal: {
      borderLeft: `4px solid ${COLORS.status.normal}`,
    },
    elevated: {
      borderLeft: `4px solid ${COLORS.status.elevated}`,
    },
    critical: {
      borderLeft: `4px solid ${COLORS.status.critical}`,
    },
  },
};

// ============================================================================
// BUTTON STYLES
// ============================================================================
export const ButtonStyles = {
  // Primary button
  primary: {
    background: GRADIENTS.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: SPACING.radius.md,
    padding: SPACING.button.padding.md,
    fontFamily: getFontFamily('button'),
    fontSize: getFontSize('button'),
    fontWeight: getFontWeight('button', 600),
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: `0 4px 14px ${COLORS.glow.primary}`,
    '&:hover': {
      boxShadow: `0 6px 20px ${COLORS.glow.primary}`,
      transform: 'translateY(-1px)',
    },
    '&:active': {
      transform: 'translateY(0)',
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  // Secondary button
  secondary: {
    background: 'transparent',
    color: COLORS.text.primary,
    border: `1px solid ${COLORS.border.default}`,
    borderRadius: SPACING.radius.md,
    padding: SPACING.button.padding.md,
    fontFamily: getFontFamily('button'),
    fontSize: getFontSize('button'),
    fontWeight: getFontWeight('button', 600),
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:hover': {
      borderColor: COLORS.primary,
      background: COLORS.surface.hover,
    },
  },

  // Ghost button
  ghost: {
    background: 'transparent',
    color: COLORS.text.secondary,
    border: 'none',
    borderRadius: SPACING.radius.md,
    padding: SPACING.button.padding.sm,
    fontFamily: getFontFamily('button'),
    fontSize: getFontSize('button'),
    fontWeight: getFontWeight('button', 600),
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:hover': {
      color: COLORS.text.primary,
      background: COLORS.surface.hover,
    },
  },

  // Icon button
  icon: {
    background: 'transparent',
    color: COLORS.text.secondary,
    border: 'none',
    borderRadius: SPACING.radius.full,
    padding: SPACING_SCALE[2],
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
      color: COLORS.text.primary,
      background: COLORS.surface.hover,
    },
  },

  // Danger button
  danger: {
    background: COLORS.status.critical,
    color: '#ffffff',
    border: 'none',
    borderRadius: SPACING.radius.md,
    padding: SPACING.button.padding.md,
    fontFamily: getFontFamily('button'),
    fontSize: getFontSize('button'),
    fontWeight: getFontWeight('button', 600),
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: `0 4px 14px ${COLORS.glow.danger}`,
    '&:hover': {
      background: COLORS.status.criticalDark,
      boxShadow: `0 6px 20px ${COLORS.glow.danger}`,
    },
  },

  // Button sizes
  size: {
    small: {
      padding: SPACING.button.padding.xs,
      fontSize: getFontSize('buttonSmall', '12px'),
    },
    medium: {
      padding: SPACING.button.padding.md,
      fontSize: getFontSize('button', '14px'),
    },
    large: {
      padding: SPACING.button.padding.lg,
      fontSize: getFontSize('buttonLarge', '16px'),
    },
  },
};

// ============================================================================
// INPUT STYLES
// ============================================================================
export const InputStyles = {
  // Text input
  text: {
    background: COLORS.glass.bg,
    border: `1px solid ${COLORS.border.default}`,
    borderRadius: SPACING.radius.md,
    padding: `${SPACING_SCALE[3]} ${SPACING_SCALE[4]}`,
    color: COLORS.text.primary,
    fontFamily: getFontFamily('inputText'),
    fontSize: getFontSize('inputText'),
    transition: 'all 0.2s ease',
    '&:focus': {
      outline: 'none',
      borderColor: COLORS.border.focus,
      boxShadow: `0 0 0 3px ${COLORS.glow.primary}`,
    },
    '&::placeholder': {
      color: COLORS.text.disabled,
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  // Search input
  search: {
    background: COLORS.glass.bg,
    border: `1px solid ${COLORS.border.default}`,
    borderRadius: SPACING.radius.full,
    padding: `${SPACING_SCALE[2]} ${SPACING_SCALE[6]}`,
    paddingLeft: SPACING_SCALE[10],
    color: COLORS.text.primary,
    fontFamily: getFontFamily('inputText'),
    fontSize: getFontSize('inputText'),
    transition: 'all 0.2s ease',
    '&:focus': {
      outline: 'none',
      borderColor: COLORS.border.focus,
      boxShadow: `0 0 0 3px ${COLORS.glow.primary}`,
    },
  },

  // Textarea
  textarea: {
    background: COLORS.glass.bg,
    border: `1px solid ${COLORS.border.default}`,
    borderRadius: SPACING.radius.md,
    padding: SPACING.card.padding.sm,
    color: COLORS.text.primary,
    fontFamily: getFontFamily('inputText'),
    fontSize: getFontSize('inputText'),
    resize: 'vertical',
    minHeight: '100px',
    transition: 'all 0.2s ease',
    '&:focus': {
      outline: 'none',
      borderColor: COLORS.border.focus,
      boxShadow: `0 0 0 3px ${COLORS.glow.primary}`,
    },
  },
};

// ============================================================================
// STATUS INDICATOR STYLES
// ============================================================================
export const StatusStyles = {
  // Status badge
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: `${SPACING_SCALE[1]} ${SPACING_SCALE[3]}`,
    borderRadius: SPACING.radius.full,
    fontFamily: getFontFamily('label2'),
    fontSize: getFontSize('label2', '12px'),
    fontWeight: getFontWeight('label2', 500),
    textTransform: 'none',
    letterSpacing: '0.02em',
  },

  // Status dot
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: SPACING.radius.full,
    display: 'inline-block',
    marginRight: SPACING_SCALE[2],
  },

  // Status variants
  variants: {
    normal: {
      background: `${COLORS.status.normal}20`,
      color: COLORS.status.normal,
      dot: {
        background: COLORS.status.normal,
        boxShadow: `0 0 8px ${COLORS.status.normal}`,
      },
    },
    elevated: {
      background: `${COLORS.status.elevated}20`,
      color: COLORS.status.elevated,
      dot: {
        background: COLORS.status.elevated,
        boxShadow: `0 0 8px ${COLORS.status.elevated}`,
      },
    },
    critical: {
      background: `${COLORS.status.critical}20`,
      color: COLORS.status.critical,
      dot: {
        background: COLORS.status.critical,
        boxShadow: `0 0 8px ${COLORS.status.critical}`,
      },
    },
    info: {
      background: `${COLORS.accent}20`,
      color: COLORS.accent,
      dot: {
        background: COLORS.accent,
        boxShadow: `0 0 8px ${COLORS.accent}`,
      },
    },
    offline: {
      background: `${COLORS.text.tertiary}20`,
      color: COLORS.text.tertiary,
      dot: {
        background: COLORS.text.tertiary,
      },
    },
  },
};

// ============================================================================
// DATA DISPLAY STYLES
// ============================================================================
export const DataDisplayStyles = {
  // Temperature display
  temperature: {
    large: {
      fontFamily: getFontFamily('digital1'),
      fontSize: getFontSize('digital1', '38px'),
      fontWeight: getFontWeight('digital1', 700),
      letterSpacing: '2px',
      lineHeight: 1.2,
    },
    medium: {
      fontFamily: getFontFamily('digital3'),
      fontSize: getFontSize('digital3', '24px'),
      fontWeight: getFontWeight('digital3', 600),
      letterSpacing: '1px',
    },
    small: {
      fontFamily: getFontFamily('digital4'),
      fontSize: getFontSize('digital4', '18px'),
      fontWeight: getFontWeight('digital4', 500),
    },
  },

  // Metric display
  metric: {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: SPACING_SCALE[2],
    },
    value: {
      fontFamily: getFontFamily('digital2'),
      fontSize: getFontSize('digital2', '28px'),
      fontWeight: getFontWeight('digital2', 600),
    },
    label: {
      fontFamily: getFontFamily('caption'),
      fontSize: getFontSize('caption', '13px'),
      fontWeight: getFontWeight('caption', 400),
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      opacity: 0.7,
    },
    unit: {
      fontFamily: getFontFamily('body3'),
      fontSize: getFontSize('body3', '13px'),
      opacity: 0.6,
    },
  },
};

// ============================================================================
// LIST STYLES
// ============================================================================
export const ListStyles = {
  // Simple list
  simple: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },

  // List item
  item: {
    display: 'flex',
    alignItems: 'center',
    padding: SPACING.list.item.md,
    borderBottom: `1px solid ${COLORS.border.subtle}`,
    transition: 'background 0.2s ease',
    '&:last-child': {
      borderBottom: 'none',
    },
    '&:hover': {
      background: COLORS.surface.hover,
    },
  },

  // List item interactive
  itemInteractive: {
    display: 'flex',
    alignItems: 'center',
    padding: SPACING.list.item.md,
    borderBottom: `1px solid ${COLORS.border.subtle}`,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:last-child': {
      borderBottom: 'none',
    },
    '&:hover': {
      background: COLORS.surface.hover,
      paddingLeft: SPACING_SCALE[5],
    },
  },
};

// ============================================================================
// OVERLAY STYLES
// ============================================================================
export const OverlayStyles = {
  // Modal backdrop
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: COLORS.overlay.dark,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },

  // Modal content
  modalContent: {
    background: COLORS.background.dark,
    borderRadius: SPACING.radius.xl,
    border: `1px solid ${COLORS.glass.border}`,
    padding: SPACING.card.padding.xl,
    maxWidth: '500px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
  },

  // Tooltip
  tooltip: {
    position: 'absolute',
    background: COLORS.background.medium,
    border: `1px solid ${COLORS.border.default}`,
    borderRadius: SPACING.radius.md,
    padding: `${SPACING_SCALE[2]} ${SPACING_SCALE[3]}`,
    fontFamily: getFontFamily('caption'),
    fontSize: getFontSize('caption', '13px'),
    color: COLORS.text.primary,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
    zIndex: 1100,
    pointerEvents: 'none',
  },
};

// ============================================================================
// ANIMATION STYLES
// ============================================================================
export const AnimationStyles = {
  // Fade animations
  fade: {
    in: {
      animation: 'fadeIn 0.3s ease-out',
      '@keyframes fadeIn': {
        from: { opacity: 0 },
        to: { opacity: 1 },
      },
    },
    out: {
      animation: 'fadeOut 0.3s ease-out',
      '@keyframes fadeOut': {
        from: { opacity: 1 },
        to: { opacity: 0 },
      },
    },
  },

  // Slide animations
  slide: {
    up: {
      animation: 'slideUp 0.3s ease-out',
      '@keyframes slideUp': {
        from: { transform: 'translateY(20px)', opacity: 0 },
        to: { transform: 'translateY(0)', opacity: 1 },
      },
    },
    down: {
      animation: 'slideDown 0.3s ease-out',
      '@keyframes slideDown': {
        from: { transform: 'translateY(-20px)', opacity: 0 },
        to: { transform: 'translateY(0)', opacity: 1 },
      },
    },
    left: {
      animation: 'slideLeft 0.3s ease-out',
      '@keyframes slideLeft': {
        from: { transform: 'translateX(20px)', opacity: 0 },
        to: { transform: 'translateX(0)', opacity: 1 },
      },
    },
    right: {
      animation: 'slideRight 0.3s ease-out',
      '@keyframes slideRight': {
        from: { transform: 'translateX(-20px)', opacity: 0 },
        to: { transform: 'translateX(0)', opacity: 1 },
      },
    },
  },

  // Pulse animation
  pulse: {
    animation: 'pulse 2s infinite',
    '@keyframes pulse': {
      '0%, 100%': { opacity: 1 },
      '50%': { opacity: 0.5 },
    },
  },

  // Glow animation
  glow: {
    animation: 'glow 2s ease-in-out infinite alternate',
    '@keyframes glow': {
      from: { boxShadow: `0 0 5px ${COLORS.glow.primary}` },
      to: { boxShadow: `0 0 20px ${COLORS.glow.primary}` },
    },
  },

  // Spin animation
  spin: {
    animation: 'spin 1s linear infinite',
    '@keyframes spin': {
      from: { transform: 'rotate(0deg)' },
      to: { transform: 'rotate(360deg)' },
    },
  },
};

// ============================================================================
// SHADOWS
// ============================================================================
export const ShadowStyles = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.2)',
  md: '0 4px 6px rgba(0, 0, 0, 0.2)',
  lg: '0 10px 15px rgba(0, 0, 0, 0.2)',
  xl: '0 20px 25px rgba(0, 0, 0, 0.2)',
  glow: `0 0 20px ${COLORS.glow.primary}`,
  glowStrong: `0 0 40px ${COLORS.glow.primary}`,
  card: '0 8px 32px rgba(0, 0, 0, 0.3)',
  cardHover: '0 12px 40px rgba(0, 0, 0, 0.4)',
  modal: '0 20px 60px rgba(0, 0, 0, 0.5)',
};

// ============================================================================
// COMPONENT LIBRARY EXPORT
// ============================================================================
export const ComponentLibrary = {
  Card: CardStyles,
  Button: ButtonStyles,
  Input: InputStyles,
  Status: StatusStyles,
  DataDisplay: DataDisplayStyles,
  List: ListStyles,
  Overlay: OverlayStyles,
  Animation: AnimationStyles,
  Shadow: ShadowStyles,
};

export default ComponentLibrary;
