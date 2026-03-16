/**
 * Layout System
 * Comprehensive layout patterns for Body Temperature Monitoring Dashboard
 * Provides responsive grid, flexbox, and container utilities
 */

import { COLORS, GRADIENTS } from './colors';
import { SPACING, BREAKPOINTS } from './spacing';

// ============================================================================
// BREAKPOINTS
// ============================================================================
export const Breakpoints = {
  values: {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
  },
  keys: ['xs', 'sm', 'md', 'lg', 'xl'],
  up: (key) => `@media (min-width: ${BREAKPOINTS.values[key]}px)`,
  down: (key) => `@media (max-width: ${BREAKPOINTS.values[key] - 1}px)`,
  between: (start, end) => 
    `@media (min-width: ${BREAKPOINTS.values[start]}px) and (max-width: ${BREAKPOINTS.values[end] - 1}px)`,
};

// ============================================================================
// CONTAINER LAYOUTS
// ============================================================================
export const ContainerStyles = {
  // Base container
  base: {
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingLeft: SPACING.layout.container.md,
    paddingRight: SPACING.layout.container.md,
  },

  // Container sizes
  sizes: {
    xs: { maxWidth: '640px' },
    sm: { maxWidth: '768px' },
    md: { maxWidth: '960px' },
    lg: { maxWidth: '1200px' },
    xl: { maxWidth: '1400px' },
    full: { maxWidth: '100%' },
  },

  // Responsive container
  responsive: {
    xs: { 
      width: '100%', 
      paddingLeft: SPACING.layout.container.xs, 
      paddingRight: SPACING.layout.container.xs 
    },
    sm: { 
      '@media (min-width: 600px)': { 
        paddingLeft: SPACING.layout.container.sm, 
        paddingRight: SPACING.layout.container.sm 
      } 
    },
    md: { 
      '@media (min-width: 900px)': { 
        paddingLeft: SPACING.layout.container.md, 
        paddingRight: SPACING.layout.container.md,
        maxWidth: '960px',
        marginLeft: 'auto',
        marginRight: 'auto',
      } 
    },
    lg: { 
      '@media (min-width: 1200px)': { 
        maxWidth: '1200px',
      } 
    },
  },
};

// ============================================================================
// GRID SYSTEM
// ============================================================================
export const GridStyles = {
  // Grid container
  container: {
    display: 'grid',
    gap: SPACING.grid.gap.md,
  },

  // Grid columns
  columns: {
    1: { gridTemplateColumns: 'repeat(1, 1fr)' },
    2: { gridTemplateColumns: 'repeat(2, 1fr)' },
    3: { gridTemplateColumns: 'repeat(3, 1fr)' },
    4: { gridTemplateColumns: 'repeat(4, 1fr)' },
    5: { gridTemplateColumns: 'repeat(5, 1fr)' },
    6: { gridTemplateColumns: 'repeat(6, 1fr)' },
    12: { gridTemplateColumns: 'repeat(12, 1fr)' },
  },

  // Responsive grid
  responsive: {
    // Mobile: 1 column
    default: { gridTemplateColumns: '1fr' },
    
    // Tablet: 2 columns
    sm: { 
      '@media (min-width: 600px)': { 
        gridTemplateColumns: 'repeat(2, 1fr)' 
      } 
    },
    
    // Small desktop: 3 columns
    md: { 
      '@media (min-width: 900px)': { 
        gridTemplateColumns: 'repeat(3, 1fr)' 
      } 
    },
    
    // Desktop: 4 columns
    lg: { 
      '@media (min-width: 1200px)': { 
        gridTemplateColumns: 'repeat(4, 1fr)' 
      } 
    },
  },

  // Gap sizes
  gap: {
    xs: { gap: SPACING.grid.gap.xs },
    sm: { gap: SPACING.grid.gap.sm },
    md: { gap: SPACING.grid.gap.md },
    lg: { gap: SPACING.grid.gap.lg },
    xl: { gap: SPACING.grid.gap.xl },
    none: { gap: 0 },
  },

  // Grid template areas
  areas: {
    // Dashboard layout
    dashboard: {
      gridTemplateAreas: `
        "header header header"
        "sidebar main main"
        "sidebar main main"
      `,
      gridTemplateColumns: '280px 1fr 1fr',
      gridTemplateRows: 'auto 1fr 1fr',
    },

    // Main with sidebar
    mainWithSidebar: {
      gridTemplateAreas: `
        "header header"
        "sidebar main"
      `,
      gridTemplateColumns: '280px 1fr',
      gridTemplateRows: 'auto 1fr',
    },

    // Three column
    threeColumn: {
      gridTemplateAreas: `
        "header header header"
        "left center right"
      `,
      gridTemplateColumns: '1fr 2fr 1fr',
      gridTemplateRows: 'auto 1fr',
    },
  },
};

// ============================================================================
// FLEXBOX LAYOUTS
// ============================================================================
export const FlexStyles = {
  // Base flex
  base: {
    display: 'flex',
  },

  // Flex directions
  direction: {
    row: { flexDirection: 'row' },
    column: { flexDirection: 'column' },
    rowReverse: { flexDirection: 'row-reverse' },
    columnReverse: { flexDirection: 'column-reverse' },
  },

  // Justify content
  justify: {
    start: { justifyContent: 'flex-start' },
    end: { justifyContent: 'flex-end' },
    center: { justifyContent: 'center' },
    between: { justifyContent: 'space-between' },
    around: { justifyContent: 'space-around' },
    evenly: { justifyContent: 'space-evenly' },
  },

  // Align items
  align: {
    start: { alignItems: 'flex-start' },
    end: { alignItems: 'flex-end' },
    center: { alignItems: 'center' },
    stretch: { alignItems: 'stretch' },
    baseline: { alignItems: 'baseline' },
  },

  // Flex wrap
  wrap: {
    noWrap: { flexWrap: 'nowrap' },
    wrap: { flexWrap: 'wrap' },
    wrapReverse: { flexWrap: 'wrap-reverse' },
  },

  // Flex grow/shrink
  flex: {
    grow: { flexGrow: 1 },
    shrink: { flexShrink: 1 },
    none: { flex: 'none' },
    auto: { flex: '1 1 auto' },
    initial: { flex: '0 1 auto' },
  },

  // Gap utilities
  gap: {
    xs: { gap: SPACING.grid.gap.xs },
    sm: { gap: SPACING.grid.gap.sm },
    md: { gap: SPACING.grid.gap.md },
    lg: { gap: SPACING.grid.gap.lg },
    xl: { gap: SPACING.grid.gap.xl },
    none: { gap: 0 },
  },
};

// ============================================================================
// SPACING LAYOUTS
// ============================================================================
export const SpacingLayouts = {
  // Stack - vertical layout with spacing
  stack: {
    display: 'flex',
    flexDirection: 'column',
  },
  
  stackGap: {
    xs: { gap: SPACING.component.tight.xs },
    sm: { gap: SPACING.component.tight.sm },
    md: { gap: SPACING.component.default.md },
    lg: { gap: SPACING.component.relaxed.xs },
    xl: { gap: SPACING.component.relaxed.md },
  },

  // Inline - horizontal layout with spacing
  inline: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  inlineGap: {
    xs: { gap: SPACING.component.tight.xs },
    sm: { gap: SPACING.component.tight.sm },
    md: { gap: SPACING.component.default.md },
    lg: { gap: SPACING.component.relaxed.xs },
    xl: { gap: SPACING.component.relaxed.md },
  },

  // Center - centered content
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Between - space between
  between: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
};

// ============================================================================
// DASHBOARD LAYOUTS
// ============================================================================
export const DashboardLayouts = {
  // Main dashboard layout
  main: {
    minHeight: '100vh',
    background: GRADIENTS.backgroundDark,
    backgroundImage: GRADIENTS.backgroundMesh,
  },

  // Header
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.layout.page.md,
    background: COLORS.surface.default,
    borderBottom: `1px solid ${COLORS.border.subtle}`,
    backdropFilter: 'blur(10px)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },

  // Sidebar
  sidebar: {
    background: COLORS.surface.default,
    borderRight: `1px solid ${COLORS.border.subtle}`,
    padding: SPACING.layout.page.md,
    height: '100%',
    overflowY: 'auto',
  },

  // Main content area
  content: {
    padding: SPACING.layout.section.md,
    overflowY: 'auto',
  },

  // Content grid
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: SPACING.grid.gap.lg,
  },

  // Stats row
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: SPACING.grid.gap.md,
    marginBottom: SPACING.layout.section.lg,
  },

  // Section
  section: {
    marginBottom: SPACING.layout.section.xl,
  },

  // Section header
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.component.default.md,
  },

  // Card grid
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: SPACING.grid.gap.lg,
  },
};

// ============================================================================
// RESPONSIVE UTILITIES
// ============================================================================
export const ResponsiveUtils = {
  // Hide on breakpoint
  hide: {
    xs: { '@media (max-width: 599px)': { display: 'none' } },
    sm: { '@media (min-width: 600px) and (max-width: 899px)': { display: 'none' } },
    md: { '@media (min-width: 900px) and (max-width: 1199px)': { display: 'none' } },
    lg: { '@media (min-width: 1200px)': { display: 'none' } },
  },

  // Show on breakpoint
  show: {
    xs: { '@media (min-width: 600px)': { display: 'none' } },
    sm: { '@media (max-width: 599px), (min-width: 900px)': { display: 'none' } },
    md: { '@media (max-width: 899px), (min-width: 1200px)': { display: 'none' } },
    lg: { '@media (max-width: 1199px)': { display: 'none' } },
  },

  // Visibility
  visible: {
    hidden: { visibility: 'hidden' },
    visible: { visibility: 'visible' },
  },
};

// ============================================================================
// POSITIONING
// ============================================================================
export const PositionStyles = {
  // Position values
  absolute: { position: 'absolute' },
  relative: { position: 'relative' },
  fixed: { position: 'fixed' },
  sticky: { position: 'sticky' },

  // Position anchors
  top: { top: 0 },
  bottom: { bottom: 0 },
  left: { left: 0 },
  right: { right: 0 },

  // Full position
  full: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },

  // Center positioning
  center: {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  },

  // Z-index scale
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
};

// ============================================================================
// WIDTH/HEIGHT
// ============================================================================
export const DimensionStyles = {
  // Width
  width: {
    auto: { width: 'auto' },
    full: { width: '100%' },
    half: { width: '50%' },
    third: { width: '33.333%' },
    quarter: { width: '25%' },
    screen: { width: '100vw' },
    minContent: { width: 'min-content' },
    maxContent: { width: 'max-content' },
    fitContent: { width: 'fit-content' },
  },

  // Height
  height: {
    auto: { height: 'auto' },
    full: { height: '100%' },
    half: { height: '50%' },
    third: { height: '33.333%' },
    quarter: { height: '25%' },
    screen: { height: '100vh' },
    minContent: { height: 'min-content' },
    maxContent: { height: 'max-content' },
    fitContent: { height: 'fit-content' },
  },

  // Min/Max
  minWidth: {
    sm: { minWidth: '200px' },
    md: { minWidth: '300px' },
    lg: { minWidth: '400px' },
    full: { minWidth: '100%' },
  },

  minHeight: {
    sm: { minHeight: '100px' },
    md: { minHeight: '200px' },
    lg: { minHeight: '300px' },
    full: { minHeight: '100%' },
    screen: { minHeight: '100vh' },
  },
};

// ============================================================================
// LAYOUT SYSTEM EXPORT
// ============================================================================
export const LayoutSystem = {
  Breakpoints,
  Container: ContainerStyles,
  Grid: GridStyles,
  Flex: FlexStyles,
  Spacing: SpacingLayouts,
  Dashboard: DashboardLayouts,
  Responsive: ResponsiveUtils,
  Position: PositionStyles,
  Dimension: DimensionStyles,
};

export default LayoutSystem;
