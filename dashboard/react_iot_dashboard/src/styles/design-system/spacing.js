/**
 * Spacing Engine
 * Comprehensive spacing system for Body Temperature Monitoring Dashboard
 * Provides consistent spacing with semantic naming and responsive support
 */

// ============================================================================
// BASE SPACING UNIT - 4px base unit system
// ============================================================================
const BASE_UNIT = 4;

// ============================================================================
// SPACING SCALE - Multiples of base unit
// ============================================================================
const SPACING_SCALE = {
  // Extra small
  0: '0px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  // Small
  4: '16px',
  5: '20px',
  6: '24px',
  // Medium
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  // Large
  12: '48px',
  14: '56px',
  16: '64px',
  // Extra large
  20: '80px',
  24: '96px',
  28: '112px',
  32: '128px',
  // Special
  auto: 'auto',
  full: '100%',
  screen: '100vw',
  minScreen: '100vh',
};

// ============================================================================
// SEMANTIC SPACING - Domain-specific spacing values
// ============================================================================
const SPACING = {
  // Component internal spacing
  component: {
    // Tight spacing for compact components
    tight: {
      xs: SPACING_SCALE[1],
      sm: SPACING_SCALE[2],
      md: SPACING_SCALE[3],
      lg: SPACING_SCALE[4],
    },
    // Default spacing
    default: {
      xs: SPACING_SCALE[2],
      sm: SPACING_SCALE[3],
      md: SPACING_SCALE[4],
      lg: SPACING_SCALE[6],
    },
    // Relaxed spacing for comfortable layouts
    relaxed: {
      xs: SPACING_SCALE[4],
      sm: SPACING_SCALE[6],
      md: SPACING_SCALE[8],
      lg: SPACING_SCALE[12],
    },
  },

  // Layout spacing
  layout: {
    // Page margins
    page: {
      xs: SPACING_SCALE[4],
      sm: SPACING_SCALE[6],
      md: SPACING_SCALE[8],
      lg: SPACING_SCALE[12],
      xl: SPACING_SCALE[16],
    },
    // Section spacing
    section: {
      xs: SPACING_SCALE[8],
      sm: SPACING_SCALE[12],
      md: SPACING_SCALE[16],
      lg: SPACING_SCALE[24],
      xl: SPACING_SCALE[32],
    },
    // Container padding
    container: {
      xs: SPACING_SCALE[4],
      sm: SPACING_SCALE[6],
      md: SPACING_SCALE[8],
      lg: SPACING_SCALE[12],
    },
  },

  // Card spacing
  card: {
    // Card padding
    padding: {
      xs: SPACING_SCALE[3],
      sm: SPACING_SCALE[4],
      md: SPACING_SCALE[6],
      lg: SPACING_SCALE[8],
      xl: SPACING_SCALE[12],
    },
    // Card gap between elements
    gap: {
      xs: SPACING_SCALE[2],
      sm: SPACING_SCALE[3],
      md: SPACING_SCALE[4],
      lg: SPACING_SCALE[6],
    },
    // Card margin
    margin: {
      xs: SPACING_SCALE[2],
      sm: SPACING_SCALE[3],
      md: SPACING_SCALE[4],
      lg: SPACING_SCALE[6],
    },
  },

  // Grid spacing
  grid: {
    // Gap between grid items
    gap: {
      xs: SPACING_SCALE[3],
      sm: SPACING_SCALE[4],
      md: SPACING_SCALE[6],
      lg: SPACING_SCALE[8],
      xl: SPACING_SCALE[12],
    },
    // Row gap
    rowGap: {
      xs: SPACING_SCALE[3],
      sm: SPACING_SCALE[4],
      md: SPACING_SCALE[6],
      lg: SPACING_SCALE[8],
    },
    // Column gap
    columnGap: {
      xs: SPACING_SCALE[3],
      sm: SPACING_SCALE[4],
      md: SPACING_SCALE[6],
      lg: SPACING_SCALE[8],
    },
  },

  // List spacing
  list: {
    // Between list items
    item: {
      xs: SPACING_SCALE[2],
      sm: SPACING_SCALE[3],
      md: SPACING_SCALE[4],
      lg: SPACING_SCALE[6],
    },
    // List padding
    padding: {
      xs: SPACING_SCALE[2],
      sm: SPACING_SCALE[3],
      md: SPACING_SCALE[4],
      lg: SPACING_SCALE[6],
    },
  },

  // Form spacing
  form: {
    // Between form fields
    field: {
      xs: SPACING_SCALE[3],
      sm: SPACING_SCALE[4],
      md: SPACING_SCALE[6],
      lg: SPACING_SCALE[8],
    },
    // Label spacing
    label: {
      xs: SPACING_SCALE[1],
      sm: SPACING_SCALE[1.5],
      md: SPACING_SCALE[2],
      lg: SPACING_SCALE[3],
    },
    // Helper text spacing
    helper: {
      xs: SPACING_SCALE[1],
      sm: SPACING_SCALE[1.5],
      md: SPACING_SCALE[2],
    },
  },

  // Button spacing
  button: {
    // Padding
    padding: {
      xs: `${SPACING_SCALE[1.5]} ${SPACING_SCALE[3]}`,
      sm: `${SPACING_SCALE[2]} ${SPACING_SCALE[4]}`,
      md: `${SPACING_SCALE[3]} ${SPACING_SCALE[6]}`,
      lg: `${SPACING_SCALE[4]} ${SPACING_SCALE[8]}`,
    },
    // Icon spacing
    iconGap: {
      xs: SPACING_SCALE[1],
      sm: SPACING_SCALE[1.5],
      md: SPACING_SCALE[2],
      lg: SPACING_SCALE[3],
    },
  },

  // Icon spacing
  icon: {
    xs: SPACING_SCALE[3],
    sm: SPACING_SCALE[4],
    md: SPACING_SCALE[5],
    lg: SPACING_SCALE[6],
    xl: SPACING_SCALE[8],
  },

  // Border radius (also managed here for consistency)
  radius: {
    none: '0px',
    sm: '4px',
    xs: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '32px',
    full: '9999px',
  },
};

// ============================================================================
// RESPONSIVE BREAKPOINTS
// ============================================================================
const BREAKPOINTS = {
  xs: '0px',
  sm: '600px',
  md: '900px',
  lg: '1200px',
  xl: '1536px',
};

const BREAKPOINT_VALUES = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
};

// ============================================================================
// SPACING UTILITIES
// ============================================================================
const SpacingUtils = {
  // Get spacing value
  get: (key) => SPACING_SCALE[key] || SPACING_SCALE[4],

  // Get semantic spacing
  getComponent: (density = 'default', size = 'md') => 
    SPACING.component[density]?.[size] || SPACING_SCALE[4],

  // Get layout spacing
  getLayout: (type = 'page', size = 'md') => 
    SPACING.layout[type]?.[size] || SPACING_SCALE[8],

  // Generate responsive styles
  responsive: (styles) => ({
    xs: { ...styles.xs },
    sm: { ...styles.sm },
    md: { ...styles.md },
    lg: { ...styles.lg },
    xl: { ...styles.xl },
  }),

  // Generate margin/padding shorthand
  mt: (value) => ({ marginTop: SPACING_SCALE[value] || value }),
  mb: (value) => ({ marginBottom: SPACING_SCALE[value] || value }),
  ml: (value) => ({ marginLeft: SPACING_SCALE[value] || value }),
  mr: (value) => ({ marginRight: SPACING_SCALE[value] || value }),
  mx: (value) => ({ marginLeft: SPACING_SCALE[value] || value, marginRight: SPACING_SCALE[value] || value }),
  my: (value) => ({ marginTop: SPACING_SCALE[value] || value, marginBottom: SPACING_SCALE[value] || value }),
  m: (value) => ({ margin: SPACING_SCALE[value] || value }),

  pt: (value) => ({ paddingTop: SPACING_SCALE[value] || value }),
  pb: (value) => ({ paddingBottom: SPACING_SCALE[value] || value }),
  pl: (value) => ({ paddingLeft: SPACING_SCALE[value] || value }),
  pr: (value) => ({ paddingRight: SPACING_SCALE[value] || value }),
  px: (value) => ({ paddingLeft: SPACING_SCALE[value] || value, paddingRight: SPACING_SCALE[value] || value }),
  py: (value) => ({ paddingTop: SPACING_SCALE[value] || value, paddingBottom: SPACING_SCALE[value] || value }),
  p: (value) => ({ padding: SPACING_SCALE[value] || value }),

  // Gap shorthand
  gap: (value) => ({ gap: SPACING_SCALE[value] || value }),
  rowGap: (value) => ({ rowGap: SPACING_SCALE[value] || value }),
  columnGap: (value) => ({ columnGap: SPACING_SCALE[value] || value }),

  // Border radius shorthand
  radius: (size) => ({ borderRadius: SPACING.radius[size] || size }),
};

// ============================================================================
// SPACING ENGINE - Main export
// ============================================================================
export const SpacingEngine = {
  BASE_UNIT,
  SPACING_SCALE,
  SPACING,
  BREAKPOINTS,
  BREAKPOINT_VALUES,
  SpacingUtils,

  // Quick access getters
  getSpacing: (key) => SpacingUtils.get(key),
  
  getRadius: (size) => SPACING.radius[size] || SPACING.radius.md,

  // Create custom spacing
  create: (multiples) => `${multiples * BASE_UNIT}px`,

  // Convert to rem
  toRem: (px) => `${px / 16}rem`,

  // Convert from rem
  fromRem: (rem) => `${parseFloat(rem) * 16}px`,
};

export { BASE_UNIT, SPACING_SCALE, SPACING, BREAKPOINTS, BREAKPOINT_VALUES, SpacingUtils };
export default SpacingEngine;
