/**
 * UI Consistency Checker
 * Validates design system implementation across the Body Temperature Monitoring Dashboard
 * Provides runtime checks for typography, colors, spacing, and component consistency
 */

import { TypographyEngine } from './typography';
import { ColorEngine } from './colors';
import { SpacingEngine } from './spacing';

// ============================================================================
// VALIDATION RULES
// ============================================================================
const ValidationRules = {
  // Typography rules
  typography: {
    allowedFontFamilies: [
      '"Inter", "Poppins", sans-serif',
      '"Space Grotesk", sans-serif',
      '"Orbitron", monospace',
      'system-ui, -apple-system, sans-serif',
    ],
    allowedFontWeights: [300, 400, 500, 600, 700, 800],
    requiredProperties: ['fontFamily', 'fontSize', 'fontWeight'],
  },

  // Color rules
  color: {
    requiredColors: ['primary', 'secondary', 'text', 'background', 'status'],
    contrastRatio: 4.5, // WCAG AA
  },

  // Spacing rules
  spacing: {
    allowedUnits: ['px', 'rem', 'em', '%'],
    baseUnit: 4,
  },

  // Component rules
  component: {
    requiredStates: ['default', 'hover', 'active', 'disabled'],
    borderRadius: [0, 4, 8, 12, 16, 20, 24, 9999],
  },
};

// ============================================================================
// VALIDATION HELPERS
// ============================================================================
const ValidationHelpers = {
  // Check if value is in allowed list
  isValidValue: (value, allowedList) => allowedList.includes(value),

  // Check if value is within range
  isInRange: (value, min, max) => value >= min && value <= max,

  // Check if value is multiple of base
  isMultipleOfBase: (value, base) => value % base === 0,

  // Check if object has required properties
  hasRequiredProperties: (obj, required) => 
    required.every((prop) => prop in obj),

  // Check contrast ratio
  meetsContrastRatio: (ratio, threshold) => ratio >= threshold,
};

// ============================================================================
// STYLE VALIDATORS
// ============================================================================
const StyleValidators = {
  // Validate typography style
  validateTypography: (style, context = 'unknown') => {
    const errors = [];
    const warnings = [];

    // Check font family
    if (style.fontFamily) {
      const isValid = ValidationRules.typography.allowedFontFamilies.some(
        (f) => style.fontFamily.includes(f.replace(/"/g, ''))
      );
      if (!isValid) {
        warnings.push(`[${context}] Non-standard font family: ${style.fontFamily}`);
      }
    }

    // Check font weight
    if (style.fontWeight) {
      if (!ValidationRules.typography.allowedFontWeights.includes(style.fontWeight)) {
        warnings.push(`[${context}] Non-standard font weight: ${style.fontWeight}`);
      }
    }

    // Check for required properties
    const hasRequired = ValidationHelpers.hasRequiredProperties(
      style,
      ValidationRules.typography.requiredProperties
    );
    if (!hasRequired) {
      errors.push(`[${context}] Missing required typography properties`);
    }

    return { valid: errors.length === 0, errors, warnings };
  },

  // Validate color usage
  validateColor: (color, context = 'unknown') => {
    const errors = [];
    const warnings = [];

    // Check if color is valid hex or rgb
    const validColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$|^rgba?\(.*\)$/;
    if (typeof color === 'string' && !validColorRegex.test(color)) {
      // Might be a design token reference
      if (!color.includes('.') && !color.includes('$')) {
        warnings.push(`[${context}] Potential invalid color: ${color}`);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  },

  // Validate spacing
  validateSpacing: (spacing, context = 'unknown') => {
    const errors = [];
    const warnings = [];

    if (typeof spacing === 'string') {
      // Extract numeric value
      const value = parseFloat(spacing);
      const unit = spacing.replace(String(value), '');

      // Check unit
      if (!ValidationRules.spacing.allowedUnits.includes(unit)) {
        warnings.push(`[${context}] Non-standard spacing unit: ${unit}`);
      }

      // Check if multiple of base unit
      if (!isNaN(value) && !ValidationHelpers.isMultipleOfBase(value, ValidationRules.spacing.baseUnit)) {
        warnings.push(`[${context}] Spacing not multiple of base unit (4px): ${spacing}`);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  },

  // Validate border radius
  validateBorderRadius: (radius, context = 'unknown') => {
    const errors = [];
    const warnings = [];

    if (typeof radius === 'string') {
      // Check for valid border radius
      if (radius.endsWith('px')) {
        const value = parseFloat(radius);
        if (!ValidationRules.component.borderRadius.includes(value)) {
          warnings.push(`[${context}] Non-standard border radius: ${radius}`);
        }
      } else if (radius !== 'full' && radius !== 'none') {
        // Could be a token reference or percentage
        if (!radius.includes('.') && !radius.includes('%')) {
          warnings.push(`[${context}] Unexpected border radius format: ${radius}`);
        }
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  },
};

// ============================================================================
// COMPONENT VALIDATORS
// ============================================================================
const ComponentValidators = {
  // Validate button
  validateButton: (props, context = 'Button') => {
    const issues = [];

    // Check for required states
    if (!props.variant) {
      issues.push({ type: 'warning', message: `[${context}] Missing variant prop` });
    }

    // Check for size prop
    if (props.size && !['small', 'medium', 'large'].includes(props.size)) {
      issues.push({ type: 'error', message: `[${context}] Invalid size: ${props.size}` });
    }

    // Check color contrast for text
    if (props.color && props.variant === 'contained') {
      const contrast = ColorEngine.ColorUtils.getContrastRatio(
        ColorEngine.COLORS[props.color] || props.color,
        '#ffffff'
      );
      if (contrast < 4.5) {
        issues.push({ 
          type: 'warning', 
          message: `[${context}] Low contrast for contained button (${contrast.toFixed(2)}:1)` 
        });
      }
    }

    return { valid: !issues.some((i) => i.type === 'error'), issues };
  },

  // Validate card
  validateCard: (props, context = 'Card') => {
    const issues = [];

    // Check for elevation or variant
    if (!props.elevation && !props.variant) {
      issues.push({ type: 'warning', message: `[${context}] Missing elevation or variant` });
    }

    // Check for interactive cursor
    if (props.onClick && !props.interactive) {
      issues.push({ type: 'info', message: `[${context}] Interactive card should have interactive prop` });
    }

    return { valid: !issues.some((i) => i.type === 'error'), issues };
  },

  // Validate input
  validateInput: (props, context = 'Input') => {
    const issues = [];

    // Check for label
    if (!props.label && !props.ariaLabel) {
      issues.push({ type: 'warning', message: `[${context}] Missing label or aria-label` });
    }

    // Check for error handling
    if (props.error && !props.helperText) {
      issues.push({ type: 'info', message: `[${context}] Error state should have helper text` });
    }

    return { valid: !issues.some((i) => i.type === 'error'), issues };
  },
};

// ============================================================================
// LAYOUT VALIDATORS
// ============================================================================
const LayoutValidators = {
  // Validate grid layout
  validateGrid: (props, context = 'Grid') => {
    const issues = [];

    // Check for columns or spacing
    if (!props.columns && !props.spacing) {
      issues.push({ type: 'warning', message: `[${context}] Missing columns or spacing` });
    }

    // Check spacing is valid
    if (props.spacing) {
      const validSpacings = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      if (!validSpacings.includes(props.spacing)) {
        issues.push({ type: 'error', message: `[${context}] Invalid spacing: ${props.spacing}` });
      }
    }

    return { valid: !issues.some((i) => i.type === 'error'), issues };
  },

  // Validate flex container
  validateFlex: (props, context = 'Flex') => {
    const issues = [];

    // Check for gap when using flex
    if (props.direction && !props.gap && !props.spacing) {
      issues.push({ type: 'info', message: `[${context}] Consider adding gap for spacing` });
    }

    return { valid: !issues.some((i) => i.type === 'error'), issues };
  },
};

// ============================================================================
// DESIGN TOKEN VALIDATOR
// ============================================================================
const TokenValidator = {
  // Validate design tokens are properly defined
  validateTokens: () => {
    const results = {
      typography: { valid: true, issues: [] },
      colors: { valid: true, issues: [] },
      spacing: { valid: true, issues: [] },
      layout: { valid: true, issues: [] },
    };

    // Validate typography tokens
    try {
      const typography = TypographyEngine.TYPOGRAPHY_SCALE;
      if (!typography || Object.keys(typography).length === 0) {
        results.typography.valid = false;
        results.typography.issues.push('Typography scale is empty');
      }
    } catch (e) {
      results.typography.valid = false;
      results.typography.issues.push(`Typography validation error: ${e.message}`);
    }

    // Validate color tokens
    try {
      const colors = ColorEngine.COLORS;
      if (!colors || Object.keys(colors).length === 0) {
        results.colors.valid = false;
        results.colors.issues.push('Color palette is empty');
      }
    } catch (e) {
      results.colors.valid = false;
      results.colors.issues.push(`Color validation error: ${e.message}`);
    }

    // Validate spacing tokens
    try {
      const spacing = SpacingEngine.SPACING_SCALE;
      if (!spacing || Object.keys(spacing).length === 0) {
        results.spacing.valid = false;
        results.spacing.issues.push('Spacing scale is empty');
      }
    } catch (e) {
      results.spacing.valid = false;
      results.spacing.issues.push(`Spacing validation error: ${e.message}`);
    }

    return {
      valid: Object.values(results).every((r) => r.valid),
      results,
    };
  },
};

// ============================================================================
// UI CONSISTENCY CHECKER - Main export
// ============================================================================
export const UIConsistencyChecker = {
  // Version info
  version: '1.0.0',

  // Style validators
  validateTypography: StyleValidators.validateTypography,
  validateColor: StyleValidators.validateColor,
  validateSpacing: StyleValidators.validateSpacing,
  validateBorderRadius: StyleValidators.validateBorderRadius,

  // Component validators
  validateButton: ComponentValidators.validateButton,
  validateCard: ComponentValidators.validateCard,
  validateInput: ComponentValidators.validateInput,

  // Layout validators
  validateGrid: LayoutValidators.validateGrid,
  validateFlex: LayoutValidators.validateFlex,

  // Token validator
  validateTokens: TokenValidator.validateTokens,

  // Run full validation
  runFullValidation: () => {
    const tokenResults = TokenValidator.validateTokens();
    return {
      timestamp: new Date().toISOString(),
      tokens: tokenResults,
      summary: {
        total: Object.keys(tokenResults.results).length,
        valid: Object.values(tokenResults.results).filter((r) => r.valid).length,
        invalid: Object.values(tokenResults.results).filter((r) => !r.valid).length,
      },
    };
  },

  // Log validation results (for debugging)
  logResults: (results) => {
    console.group('🎨 UI Consistency Check');
    console.log('Timestamp:', results.timestamp);
    console.log('Summary:', results.summary);
    
    Object.entries(results.tokens.results).forEach(([key, result]) => {
      console.group(key.toUpperCase());
      console.log('Valid:', result.valid);
      if (result.issues.length > 0) {
        console.log('Issues:', result.issues);
      }
      console.groupEnd();
    });
    
    console.groupEnd();
  },
};

export default UIConsistencyChecker;
