/**
 * Color Engine
 * Comprehensive color system for Body Temperature Monitoring Dashboard
 * Provides consistent color palette with semantic naming and accessibility support
 */

// ============================================================================
// BASE COLORS - Foundation palette
// ============================================================================
const BASE_COLORS = {
  // Primary palette - Indigo/Violet
  indigo: {
    50: '#eef2ff',
    100: '#e0e7ff',
    200: '#c7d2fe',
    300: '#a5b4fc',
    400: '#818cf8',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
    800: '#3730a3',
    900: '#312e81',
  },
  violet: {
    50: '#f5f3ff',
    100: '#ede9fe',
    200: '#ddd6fe',
    300: '#c4b5fd',
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
    800: '#5b21b6',
    900: '#4c1d95',
  },
  // Secondary palette - Cyan
  cyan: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63',
  },
  // Semantic colors
  green: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  amber: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
  red: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },
  // Neutral palette
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
  // Additional colors
  orange: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316',
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
  },
  rose: {
    50: '#fff1f2',
    100: '#ffe4e6',
    200: '#fecdd3',
    300: '#fda4af',
    400: '#fb7185',
    500: '#f43f5e',
    600: '#e11d48',
    700: '#be123c',
    800: '#9f1239',
    900: '#881337',
  },
};

// ============================================================================
// SEMANTIC COLORS - Domain-specific color definitions
// ============================================================================
const COLORS = {
  // Primary brand colors
  primary: BASE_COLORS.indigo[500],
  primaryLight: BASE_COLORS.indigo[400],
  primaryDark: BASE_COLORS.indigo[600],
  secondary: BASE_COLORS.violet[500],
  secondaryLight: BASE_COLORS.violet[400],
  secondaryDark: BASE_COLORS.violet[600],

  // Accent colors
  accent: BASE_COLORS.cyan[500],
  accentLight: BASE_COLORS.cyan[400],
  accentDark: BASE_COLORS.cyan[600],

  // Status colors - Medical context
  status: {
    normal: BASE_COLORS.green[500],
    normalLight: BASE_COLORS.green[400],
    normalDark: BASE_COLORS.green[600],
    elevated: BASE_COLORS.amber[500],
    elevatedLight: BASE_COLORS.amber[400],
    elevatedDark: BASE_COLORS.amber[600],
    critical: BASE_COLORS.red[500],
    criticalLight: BASE_COLORS.red[400],
    criticalDark: BASE_COLORS.red[600],
  },

  // Medical temperature zones
  temperature: {
    hypothermic: '#3b82f6',    // < 36°C
    normal: BASE_COLORS.green[500],      // 36-37.5°C
    lowFever: BASE_COLORS.amber[500],    // 37.5-38°C
    fever: BASE_COLORS.orange[500] || '#f97316',     // 38-39°C
    highFever: BASE_COLORS.red[500],     // > 39°C
  },

  // Connection status
  connection: {
    connected: BASE_COLORS.green[500],
    connecting: BASE_COLORS.amber[500],
    disconnected: BASE_COLORS.red[500],
    offline: BASE_COLORS.slate[500],
  },

  // Text colors
  text: {
    primary: BASE_COLORS.slate[100],
    secondary: BASE_COLORS.slate[400],
    tertiary: BASE_COLORS.slate[500],
    disabled: BASE_COLORS.slate[600],
    inverse: BASE_COLORS.slate[900],
  },

  // Background colors
  background: {
    darkest: BASE_COLORS.slate[950],
    dark: BASE_COLORS.slate[900],
    medium: BASE_COLORS.slate[800],
    light: BASE_COLORS.slate[700],
    lightest: BASE_COLORS.slate[600],
  },

  // Surface colors (for cards, panels)
  surface: {
    default: 'rgba(30, 41, 59, 0.8)',
    elevated: 'rgba(51, 65, 85, 0.6)',
    hover: 'rgba(71, 85, 105, 0.4)',
    active: 'rgba(99, 102, 241, 0.2)',
  },

  // Glass effect colors
  glass: {
    bg: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.08)',
    borderHover: 'rgba(99, 102, 241, 0.4)',
    highlight: 'rgba(255, 255, 255, 0.1)',
  },

  // Border colors
  border: {
    default: 'rgba(148, 163, 184, 0.2)',
    subtle: 'rgba(148, 163, 184, 0.1)',
    strong: 'rgba(148, 163, 184, 0.3)',
    focus: BASE_COLORS.indigo[500],
  },

  // Glow effects
  glow: {
    primary: 'rgba(99, 102, 241, 0.4)',
    secondary: 'rgba(139, 92, 246, 0.4)',
    success: 'rgba(34, 197, 94, 0.4)',
    warning: 'rgba(245, 158, 11, 0.4)',
    danger: 'rgba(239, 68, 68, 0.4)',
    cyan: 'rgba(6, 182, 212, 0.4)',
  },

  // Overlay colors
  overlay: {
    light: 'rgba(0, 0, 0, 0.3)',
    medium: 'rgba(0, 0, 0, 0.5)',
    dark: 'rgba(0, 0, 0, 0.7)',
  },
};

// ============================================================================
// GRADIENTS - Predefined gradient combinations
// ============================================================================
const GRADIENTS = {
  // Primary gradients
  primary: `linear-gradient(90deg, ${BASE_COLORS.indigo[500]}, ${BASE_COLORS.violet[500]})`,
  primaryReverse: `linear-gradient(90deg, ${BASE_COLORS.violet[500]}, ${BASE_COLORS.indigo[500]})`,
  primaryVertical: `linear-gradient(180deg, ${BASE_COLORS.indigo[500]}, ${BASE_COLORS.violet[500]})`,

  // Background gradients
  backgroundDark: `linear-gradient(180deg, ${BASE_COLORS.slate[950]} 0%, ${BASE_COLORS.slate[900]} 50%, ${BASE_COLORS.slate[800]} 100%)`,
  backgroundRadial: `radial-gradient(ellipse at top, ${BASE_COLORS.slate[800]} 0%, ${BASE_COLORS.slate[950]} 70%)`,
  backgroundMesh: `
    radial-gradient(at 40% 20%, ${BASE_COLORS.indigo[900]}40 0px, transparent 50%),
    radial-gradient(at 80% 0%, ${BASE_COLORS.violet[900]}40 0px, transparent 50%),
    radial-gradient(at 0% 50%, ${BASE_COLORS.cyan[900]}30 0px, transparent 50%),
    radial-gradient(at 80% 50%, ${BASE_COLORS.indigo[900]}30 0px, transparent 50%),
    radial-gradient(at 0% 100%, ${BASE_COLORS.violet[900]}40 0px, transparent 50%)
  `,

  // Card gradients
  cardGlass: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)`,
  cardGlow: `linear-gradient(135deg, ${BASE_COLORS.indigo[500]}20 0%, ${BASE_COLORS.violet[500]}10 100%)`,

  // Status gradients
  success: `linear-gradient(90deg, ${BASE_COLORS.green[500]}, ${BASE_COLORS.cyan[500]})`,
  warning: `linear-gradient(90deg, ${BASE_COLORS.amber[500]}, ${BASE_COLORS.orange[500] || '#f97316'})`,
  danger: `linear-gradient(90deg, ${BASE_COLORS.red[500]}, ${BASE_COLORS.rose[500] || '#f43f5e'})`,
  info: `linear-gradient(90deg, ${BASE_COLORS.cyan[500]}, ${BASE_COLORS.indigo[500]})`,

  // Temperature gradients
  temperatureNormal: `linear-gradient(90deg, ${BASE_COLORS.green[500]}, ${BASE_COLORS.cyan[500]})`,
  temperatureElevated: `linear-gradient(90deg, ${BASE_COLORS.amber[500]}, ${BASE_COLORS.orange[500]})`,
  temperatureHigh: `linear-gradient(90deg, ${BASE_COLORS.red[500]}, ${BASE_COLORS.orange[500]})`,
};

// ============================================================================
// COLOR UTILITIES - Functions for color manipulation
// ============================================================================
const ColorUtils = {
  // Get color with opacity
  withOpacity: (color, opacity) => {
    if (color.startsWith('rgba')) {
      return color.replace(/[\d.]+\)$/, `${opacity})`);
    }
    if (color.startsWith('rgb')) {
      return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
    }
    return color;
  },

  // Lighten a hex color
  lighten: (hex, percent) => {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
    const B = Math.min(255, (num & 0x0000ff) + amt);
    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
  },

  // Darken a hex color
  darken: (hex, percent) => {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00ff) - amt);
    const B = Math.max(0, (num & 0x0000ff) - amt);
    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
  },

  // Get contrast ratio between two colors
  getContrastRatio: (color1, color2) => {
    const getLuminance = (hex) => {
      const rgb = parseInt(hex.slice(1), 16);
      const r = ((rgb >> 16) & 0xff) / 255;
      const g = ((rgb >> 8) & 0xff) / 255;
      const b = (rgb & 0xff) / 255;
      const [rs, gs, bs] = [r, g, b].map((c) => {
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };
    const l1 = getLuminance(color1);
    const l2 = getLuminance(color2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  },

  // Check if text should be light or dark based on background
  getTextColor: (backgroundColor) => {
    const contrast = ColorUtils.getContrastRatio(backgroundColor, '#ffffff');
    return contrast >= 4.5 ? '#ffffff' : '#000000';
  },

  // Get temperature color based on value
  getTemperatureColor: (temp) => {
    if (temp < 36) return COLORS.temperature.hypothermic;
    if (temp <= 37.5) return COLORS.temperature.normal;
    if (temp <= 38) return COLORS.temperature.lowFever;
    if (temp <= 39) return COLORS.temperature.fever;
    return COLORS.temperature.highFever;
  },

  // Get status color based on temperature status
  getStatusColor: (status) => {
    switch (status) {
      case 'normal': return COLORS.status.normal;
      case 'elevated': return COLORS.status.elevated;
      case 'critical': return COLORS.status.critical;
      default: return COLORS.text.secondary;
    }
  },
};

// ============================================================================
// COLOR ENGINE - Main export
// ============================================================================
export const ColorEngine = {
  BASE_COLORS,
  COLORS,
  GRADIENTS,
  ColorUtils,

  // Quick access getters
  getColor: (path) => {
    const keys = path.split('.');
    let result = COLORS;
    for (const key of keys) {
      result = result?.[key];
    }
    return result;
  },

  getGradient: (name) => GRADIENTS[name] || GRADIENTS.primary,

  getBaseColor: (name, shade = 500) => BASE_COLORS[name]?.[shade] || name,
};

export { BASE_COLORS, COLORS, GRADIENTS, ColorUtils };
export default ColorEngine;
