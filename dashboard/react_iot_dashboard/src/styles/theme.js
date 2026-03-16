/**
 * Material UI Theme Configuration
 * Now uses the Design System for consistent styling
 * 
 * @deprecated Use createDesignSystemTheme from design-system instead
 */

import DesignSystem from './design-system';

// Re-export design system tokens for backward compatibility
export const designTokens = {
  typography: {
    ...DesignSystem.TYPOGRAPHY_SCALE,
    // Backward compatibility aliases
    cardTitle: DesignSystem.TYPOGRAPHY_SCALE?.cardTitle || { fontSize: '20px', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
    smallLabel: DesignSystem.TYPOGRAPHY_SCALE?.label || { fontSize: '14px', fontFamily: '"Inter", sans-serif', fontWeight: 500 },
    fontFamilyDigital: DesignSystem.FONTS?.digital || '"Orbitron", monospace',
    fontFamilyPrimary: DesignSystem.FONTS?.primary || '"Inter", sans-serif',
    fontFamilyHeading: DesignSystem.FONTS?.heading || '"Space Grotesk", sans-serif',
  },
  colors: {
    ...DesignSystem.COLORS,
    // Backward compatibility aliases
    primary: DesignSystem.COLORS?.primary || '#6366f1',
    glassBg: DesignSystem.COLORS?.glass?.bg || 'rgba(255, 255, 255, 0.05)',
    glassBorder: DesignSystem.COLORS?.glass?.border || 'rgba(255, 255, 255, 0.08)',
    glassBorderHover: DesignSystem.COLORS?.glass?.borderHover || 'rgba(99, 102, 241, 0.4)',
    textPrimary: DesignSystem.COLORS?.text?.primary || '#ffffff',
    textSecondary: DesignSystem.COLORS?.text?.secondary || '#e5e7eb',
    medicalGreen: DesignSystem.COLORS?.status?.normal || '#22c55e',
    criticalRed: DesignSystem.COLORS?.status?.critical || '#ef4444',
  },
  spacing: {
    xs: '8px',
    sm: '16px',
    md: '24px',
    lg: '32px',
    xl: '48px',
    ...DesignSystem.SPACING_SCALE,
  },
  borderRadius: DesignSystem.SPACING?.radius || { lg: '20px', sm: '8px', md: '12px' },
  gradients: DesignSystem.GRADIENTS,
  glass: DesignSystem.COLORS?.glass || {},
};

export const typography = {
  fontFamilyPrimary: DesignSystem.FONTS?.primary || '"Inter", "Poppins", sans-serif',
  fontFamilyHeading: DesignSystem.FONTS?.heading || '"Space Grotesk", sans-serif',
  fontFamilyDigital: DesignSystem.FONTS?.digital || '"Orbitron", monospace',
  ...DesignSystem.TYPOGRAPHY_SCALE,
};

export const colors = DesignSystem.COLORS || {};

export const spacing = {
  xs: '8px',
  sm: '16px',
  md: '24px',
  lg: '32px',
  xl: '48px',
  ...DesignSystem.SPACING_SCALE,
};

export const borderRadius = DesignSystem.SPACING?.radius || {};

// Create theme using design system
const theme = DesignSystem.createTheme();

export default theme;
