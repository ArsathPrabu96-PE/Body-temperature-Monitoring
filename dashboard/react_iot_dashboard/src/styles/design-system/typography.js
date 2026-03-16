/**
 * Typography Engine
 * Comprehensive typography system for Body Temperature Monitoring Dashboard
 * Enforces consistent font styles with auto-scaling for responsive design
 */

const FONTS = {
  primary: '"Inter", "Poppins", sans-serif',
  heading: '"Space Grotesk", sans-serif',
  digital: '"Orbitron", monospace',
  fallback: 'system-ui, -apple-system, sans-serif',
};

const FONT_WEIGHTS = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
};

const LINE_HEIGHTS = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
};

// ============================================================================
// STRICT TYPOGRAPHY SCALE - No random font sizes allowed
// ============================================================================
const TYPOGRAPHY_SCALE = {
  // Dashboard Title - 42px
  dashboardTitle: {
    fontFamily: FONTS.heading,
    fontSize: '42px',
    fontWeight: FONT_WEIGHTS.extrabold,
    letterSpacing: '1.5px',
    lineHeight: LINE_HEIGHTS.tight,
  },
  
  // Section Titles - 22px
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: '22px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
    letterSpacing: '0.5px',
  },
  
  // Card Titles - 20px
  cardTitle: {
    fontFamily: FONTS.heading,
    fontSize: '20px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
  },
  
  // Primary Data Values - 38px, Orbitron with glow
  dataValueLarge: {
    fontFamily: FONTS.digital,
    fontSize: '38px',
    fontWeight: FONT_WEIGHTS.bold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '2px',
    textShadow: '0 0 10px rgba(99,102,241,0.6)',
  },
  
  // Secondary Data Values - 28px
  dataValueMedium: {
    fontFamily: FONTS.digital,
    fontSize: '28px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '1.5px',
  },
  
  // Body Text - 16px
  body1: {
    fontFamily: FONTS.primary,
    fontSize: '16px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.relaxed,
    letterSpacing: '0.01em',
  },
  
  // Labels - 14px
  label: {
    fontFamily: FONTS.primary,
    fontSize: '14px',
    fontWeight: FONT_WEIGHTS.medium,
    lineHeight: LINE_HEIGHTS.normal,
    letterSpacing: '0.02em',
  },
  
  // Small Text - 13px (minimum allowed)
  smallText: {
    fontFamily: FONTS.primary,
    fontSize: '13px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.normal,
    letterSpacing: '0.02em',
  },
  
  // Display - Hero sections
  display1: {
    fontFamily: FONTS.heading,
    fontSize: '48px',
    fontWeight: FONT_WEIGHTS.extrabold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '-0.02em',
  },
  display2: {
    fontFamily: FONTS.heading,
    fontSize: '40px',
    fontWeight: FONT_WEIGHTS.bold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '-0.01em',
  },
  display3: {
    fontFamily: FONTS.heading,
    fontSize: '32px',
    fontWeight: FONT_WEIGHTS.bold,
    lineHeight: LINE_HEIGHTS.normal,
  },

  // Headings
  h1: {
    fontFamily: FONTS.heading,
    fontSize: '32px',
    fontWeight: FONT_WEIGHTS.extrabold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '1.5px',
  },
  h2: {
    fontFamily: FONTS.heading,
    fontSize: '28px',
    fontWeight: FONT_WEIGHTS.bold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '1px',
  },
  h3: {
    fontFamily: FONTS.heading,
    fontSize: '24px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
  },
  h4: {
    fontFamily: FONTS.heading,
    fontSize: '20px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
  },
  h5: {
    fontFamily: FONTS.heading,
    fontSize: '18px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
  },
  h6: {
    fontFamily: FONTS.heading,
    fontSize: '16px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
  },

  body2: {
    fontFamily: FONTS.primary,
    fontSize: '14px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.normal,
  },
  caption: {
    fontFamily: FONTS.primary,
    fontSize: '13px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.normal,
    opacity: 0.7,
  },
  
  // Button text
  button: {
    fontFamily: FONTS.primary,
    fontSize: '14px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
    textTransform: 'none',
  },
  
  // Digital display
  digital: {
    fontFamily: FONTS.digital,
    fontSize: '24px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.tight,
  },
  
  // Button sizes
  buttonSmall: {
    fontFamily: FONTS.primary,
    fontSize: '12px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
    textTransform: 'none',
  },
  buttonLarge: {
    fontFamily: FONTS.primary,
    fontSize: '16px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.normal,
    textTransform: 'none',
  },
  
  // Digital display variants
  digital1: {
    fontFamily: FONTS.digital,
    fontSize: '38px',
    fontWeight: FONT_WEIGHTS.bold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '2px',
  },
  digital2: {
    fontFamily: FONTS.digital,
    fontSize: '28px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.tight,
    letterSpacing: '1.5px',
  },
  digital3: {
    fontFamily: FONTS.digital,
    fontSize: '24px',
    fontWeight: FONT_WEIGHTS.semibold,
    lineHeight: LINE_HEIGHTS.tight,
  },
  digital4: {
    fontFamily: FONTS.digital,
    fontSize: '18px',
    fontWeight: FONT_WEIGHTS.medium,
    lineHeight: LINE_HEIGHTS.tight,
  },
  
  // Body text variants
  body3: {
    fontFamily: FONTS.primary,
    fontSize: '13px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.normal,
  },
  
  // Label variants
  label2: {
    fontFamily: FONTS.primary,
    fontSize: '12px',
    fontWeight: FONT_WEIGHTS.medium,
    lineHeight: LINE_HEIGHTS.normal,
    letterSpacing: '0.02em',
  },
  
  // Input text
  inputText: {
    fontFamily: FONTS.primary,
    fontSize: '14px',
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: LINE_HEIGHTS.normal,
  },
};

// ============================================================================
// RESPONSIVE TYPOGRAPHY - Auto font scaling
// ============================================================================
const RESPONSIVE_TYPOGRAPHY = {
  // Desktop: Large fonts
  desktop: { ...TYPOGRAPHY_SCALE },
  
  // Tablet: Reduce by 10%
  tablet: Object.fromEntries(
    Object.entries(TYPOGRAPHY_SCALE).map(([key, value]) => [
      key,
      {
        ...value,
        fontSize: value.fontSize 
          ? `${parseFloat(value.fontSize) * 0.9}px` 
          : value.fontSize,
      },
    ])
  ),
  
  // Mobile: Reduce by 15%
  mobile: Object.fromEntries(
    Object.entries(TYPOGRAPHY_SCALE).map(([key, value]) => [
      key,
      {
        ...value,
        fontSize: value.fontSize 
          ? `${parseFloat(value.fontSize) * 0.85}px` 
          : value.fontSize,
      },
    ])
  ),
};

// ============================================================================
// GRADIENT TEXT STYLES - Limited use
// ============================================================================
const GRADIENT_TEXT = {
  dashboardTitle: {
    background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  analytics: {
    background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  sectionHighlight: {
    background: 'linear-gradient(90deg, #06b6d4, #6366f1)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
};

// ============================================================================
// TYPOGRAPHY ENGINE
// ============================================================================
export const TypographyEngine = {
  FONTS,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  TYPOGRAPHY_SCALE,
  RESPONSIVE_TYPOGRAPHY,
  GRADIENT_TEXT,

  // Get typography with responsive scaling
  getTypography: (key, breakpoint = 'desktop') => {
    const scale = RESPONSIVE_TYPOGRAPHY[breakpoint] || TYPOGRAPHY_SCALE;
    return scale[key] || TYPOGRAPHY_SCALE[key] || TYPOGRAPHY_SCALE.body1;
  },

  // Get gradient text style
  getGradientText: (type = 'dashboardTitle') => {
    return GRADIENT_TEXT[type] || GRADIENT_TEXT.dashboardTitle;
  },

  // Generate responsive CSS media queries
  getResponsiveStyles: (key) => ({
    fontSize: TYPOGRAPHY_SCALE[key]?.fontSize || '16px',
    '@media (min-width: 601px) and (max-width: 960px)': {
      fontSize: RESPONSIVE_TYPOGRAPHY.tablet[key]?.fontSize || '16px',
    },
    '@media (max-width: 600px)': {
      fontSize: RESPONSIVE_TYPOGRAPHY.mobile[key]?.fontSize || '16px',
    },
  }),
};

export { FONTS, FONT_WEIGHTS, LINE_HEIGHTS, TYPOGRAPHY_SCALE, RESPONSIVE_TYPOGRAPHY, GRADIENT_TEXT };
export default TypographyEngine;
