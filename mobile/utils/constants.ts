export const COLORS = {
  primary: '#3498db',
  primaryDark: '#2980b9',
  secondary: '#2ecc71',
  secondaryDark: '#27ae60',
  warning: '#f39c12',
  warningDark: '#e67e22',
  danger: '#e74c3c',
  dangerDark: '#c0392b',
  cancel: '#95a5a6',
  cancelDark: '#7f8c8d',
  success: '#2ecc71',
  info: '#3498db',
  
  text: {
    primary: '#2c3e50',
    secondary: '#7f8c8d',
    light: '#ecf0f1',
    white: '#ffffff',
  },
  
  background: {
    primary: '#f7f9fc',
    white: '#ffffff',
    light: '#ecf0f1',
  },
  
  border: {
    light: '#e0e0e0',
    medium: '#bdc3c7',
    dark: '#95a5a6',
  },
  
  disabled: '#bdc3c7',
};

export const GAME_STATUS_COLORS = {
  waiting: COLORS.warning,
  active: COLORS.primary,
  completed: COLORS.success,
};

export const GAME_STATUS_LABELS = {
  waiting: 'Waiting',
  active: 'Active',
  completed: 'Completed',
};

export const CODE_LENGTH = 4;
export const MAX_ATTEMPTS = 5;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  title: 36,
};

export const FONT_WEIGHTS = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

