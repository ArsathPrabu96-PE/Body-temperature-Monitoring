/**
 * Design System
 * Comprehensive design system for Body Temperature Monitoring Dashboard
 * 
 * Provides:
 * - Typography Engine: Consistent typography with semantic naming
 * - Color Engine: Comprehensive color palette with accessibility support
 * - Spacing Engine: Modular spacing system with responsive breakpoints
 * - Component Library: Pre-built component styles and patterns
 * - Layout System: Grid, flexbox, and container utilities
 * - UI Consistency Checker: Runtime validation for design tokens
 * 
 * @version 1.0.0
 * @author Body Temperature Monitoring Team
 */

// ============================================================================
// IMPORTS - All must be at the top
// ============================================================================

import { createTheme } from '@mui/material/styles';

// Engine imports
import TypographyEngine from './typography';
import ColorEngine from './colors';
import SpacingEngine from './spacing';
import ComponentLibrary from './components';
import LayoutSystem from './layout';
import UIConsistencyChecker from './validator';

// Re-export imports
import { 
  TYPOGRAPHY_SCALE, 
  RESPONSIVE_TYPOGRAPHY,
  GRADIENT_TEXT,
  FONTS, 
  FONT_WEIGHTS 
} from './typography';

import { 
  COLORS, 
  GRADIENTS, 
  ColorUtils 
} from './colors';

import { 
  SPACING_SCALE, 
  SPACING, 
  BREAKPOINTS, 
  SpacingUtils 
} from './spacing';

import { 
  CardStyles,
  ButtonStyles,
  InputStyles,
  StatusStyles,
  DataDisplayStyles,
  ListStyles,
  OverlayStyles,
  AnimationStyles,
  ShadowStyles,
} from './components';

import { 
  Breakpoints,
  ContainerStyles,
  GridStyles,
  FlexStyles,
  SpacingLayouts,
  DashboardLayouts,
  ResponsiveUtils,
  PositionStyles,
  DimensionStyles,
} from './layout';

// ============================================================================
// CREATE MUI THEME
// ============================================================================

/**
 * Create a Material UI theme from design system tokens
 * @param {Object} options - Theme customization options
 * @returns {Object} MUI theme object
 */
const createDesignSystemTheme = (options = {}) => {
  const theme = createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: COLORS.primary,
        light: COLORS.primaryLight,
        dark: COLORS.primaryDark,
      },
      secondary: {
        main: COLORS.secondary,
        light: COLORS.secondaryLight,
        dark: COLORS.secondaryDark,
      },
      success: {
        main: COLORS.status.normal,
        light: COLORS.status.normalLight,
        dark: COLORS.status.normalDark,
      },
      warning: {
        main: COLORS.status.elevated,
        light: COLORS.status.elevatedLight,
        dark: COLORS.status.elevatedDark,
      },
      error: {
        main: COLORS.status.critical,
        light: COLORS.status.criticalLight,
        dark: COLORS.status.criticalDark,
      },
      background: {
        default: COLORS.background.darkest,
        paper: COLORS.background.dark,
      },
      text: {
        primary: COLORS.text.primary,
        secondary: COLORS.text.secondary,
      },
    },
    
    typography: {
      fontFamily: FONTS.primary,
      h1: TYPOGRAPHY_SCALE.h1,
      h2: TYPOGRAPHY_SCALE.h2,
      h3: TYPOGRAPHY_SCALE.h3,
      h4: TYPOGRAPHY_SCALE.h4,
      h5: TYPOGRAPHY_SCALE.h5,
      h6: TYPOGRAPHY_SCALE.h6,
      body1: TYPOGRAPHY_SCALE.body1,
      body2: TYPOGRAPHY_SCALE.body2,
      caption: TYPOGRAPHY_SCALE.caption,
      button: TYPOGRAPHY_SCALE.button,
    },
    
    shape: {
      borderRadius: 12,
    },
    
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            fontFamily: FONTS?.primary || 'Inter, sans-serif',
            background: GRADIENTS?.backgroundDark || 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          },
        },
      },
      
      MuiCard: {
        styleOverrides: {
          root: {
            background: COLORS.glass.bg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${COLORS.glass.border}`,
            borderRadius: 20,
            padding: SPACING.card.padding.md,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          },
        },
      },
      
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 12,
            padding: '12px 24px',
          },
        },
      },
      
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              backgroundColor: COLORS.glass.bg,
            },
          },
        },
      },
      
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 8,
          },
        },
      },
    },
    
    ...options,
  });
  
  return theme;
};

// ============================================================================
// RE-EXPORTS
// ============================================================================

// Typography exports
export { 
  TYPOGRAPHY_SCALE, 
  RESPONSIVE_TYPOGRAPHY,
  GRADIENT_TEXT,
  FONTS, 
  FONT_WEIGHTS 
};

// Color exports
export { 
  COLORS, 
  GRADIENTS, 
  ColorUtils 
};

// Spacing exports
export { 
  SPACING_SCALE, 
  SPACING, 
  BREAKPOINTS, 
  SpacingUtils 
};

// Component library exports
export { 
  CardStyles,
  ButtonStyles,
  InputStyles,
  StatusStyles,
  DataDisplayStyles,
  ListStyles,
  OverlayStyles,
  AnimationStyles,
  ShadowStyles,
};

// Layout system exports
export { 
  Breakpoints,
  ContainerStyles,
  GridStyles,
  FlexStyles,
  SpacingLayouts,
  DashboardLayouts,
  ResponsiveUtils,
  PositionStyles,
  DimensionStyles,
};

// Engine exports
export { 
  TypographyEngine,
  ColorEngine,
  SpacingEngine,
  ComponentLibrary,
  LayoutSystem,
  UIConsistencyChecker,
};

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

/**
 * Design System Configuration
 */
const DesignSystem = {
  version: '1.0.0',
  name: 'Body Temperature Monitoring Design System',
  
  // Modules
  Typography: TypographyEngine,
  Colors: ColorEngine,
  Spacing: SpacingEngine,
  Components: ComponentLibrary,
  Layout: LayoutSystem,
  Validator: UIConsistencyChecker,
  
  // Utilities
  createTheme: createDesignSystemTheme,
  
  // Run validation on import (for development)
  validate: () => {
    if (process.env.NODE_ENV === 'development') {
      const results = UIConsistencyChecker.runFullValidation();
      UIConsistencyChecker.logResults(results);
      return results;
    }
    return null;
  },
};

// Run validation in development (lazy, wrapped in try-catch)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  try {
    setTimeout(() => {
      DesignSystem.validate();
    }, 0);
  } catch (e) {
    // Silently ignore validation errors at startup
    console.warn('Design system validation skipped:', e.message);
  }
}

export default DesignSystem;
