export const ACCENT = '#10B981';

const base = {
  accent: ACCENT,
  accentForeground: '#FFFFFF',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  focusRing: ACCENT,
};

export const themes = [
  {
    name: 'Light',
    background: '#FAFAFA',
    secondary: '#FFFFFF',
    text: '#18181B',
    accent: base.accent,
    special: '#E4E4E7',
    primary: '#F4F4F5',
    highlight: '#F4F4F5',
    light: '#71717A',
    dark: '#18181B',
    subtle: '#F4F4F5',
    // token baru
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E4E4E7',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    accentForeground: base.accentForeground,
    success: base.success,
    warning: base.warning,
    danger: base.danger,
    focusRing: base.focusRing,
  },
  {
    name: 'Dark',
    background: '#0F0F10',
    secondary: '#18181B',
    text: '#FAFAFA',
    accent: base.accent,
    special: '#27272A',
    primary: '#1F1F23',
    highlight: '#27272A',
    light: '#A1A1AA',
    dark: '#0F0F10',
    subtle: '#1F1F23',
    // token baru
    surface: '#18181B',
    surfaceElevated: '#1F1F23',
    border: '#27272A',
    textPrimary: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    accentForeground: base.accentForeground,
    success: base.success,
    warning: base.warning,
    danger: base.danger,
    focusRing: base.focusRing,
  },
];

export const THEME_MODES = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'Ikuti Sistem' },
];

export const getThemeByName = (name) => themes.find((t) => t.name === name) || themes[0];

export const resolveTheme = (mode) => {
  if (mode === 'light' || mode === 'dark') return getThemeByName(mode === 'light' ? 'Light' : 'Dark');
  const prefersDark = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;
  return prefersDark ? themes[1] : themes[0];
};

export const formatRupiah = (angka) => {
    if (typeof angka !== 'string' && typeof angka !== 'number') return '';
    let number_string = angka.toString().replace(/[^,\d]/g, '');
    const split = number_string.split(',');
    const sisa = split[0].length % 3;
    let rupiah = split[0].substr(0, sisa);
    const ribuan = split[0].substr(sisa).match(/\d{3}/gi);
    if (ribuan) {
      const separator = sisa ? '.' : '';
      rupiah += separator + ribuan.join('.');
    }
    const formatted = split[1] !== undefined ? `${rupiah},${split[1]}` : rupiah;
    return `Rp ${formatted}`;
};

export const getThemeTransition = (duration = 300) => {
  return `all ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
};

export const getSmoothTransition = (properties = ['all'], duration = 300) => {
  return properties.map(prop => `${prop} ${duration}ms ease-in-out`).join(', ');
};

export const getThemeAwareColor = (theme, type, opacity = 1) => {
  const colors = {
    primary: theme.primary,
    secondary: theme.secondary,
    accent: theme.accent,
    text: theme.text,
    highlight: theme.highlight || theme.accent,
    light: theme.light || '#a3a3a3',
    dark: theme.dark || theme.primary,
    subtle: theme.subtle || theme.secondary
  };
  const color = colors[type] || theme.text;
  if (opacity < 1) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return color;
};

export const getThemeGradient = (theme, direction = '135deg') => {
  return `linear-gradient(${direction}, ${theme.secondary} 0%, ${theme.subtle || theme.primary} 100%)`;
};

export const getHoverGradient = (theme, color) => {
  return `radial-gradient(circle at 30% 20%, ${color}30 0%, transparent 50%), radial-gradient(circle at 70% 80%, ${theme.accent}20 0%, transparent 50%)`;
};

export const getThemeShadow = (theme, intensity = 'medium') => {
  const intensities = {
    light: `${theme.primary}10`,
    medium: `${theme.primary}20`,
    strong: `${theme.primary}30`,
    extra: `${theme.primary}40`
  };
  const opacity = intensities[intensity] || intensities.medium;
  return `0 8px 32px -4px ${opacity}, 0 4px 16px -2px ${theme.primary}10, 0 2px 8px -1px ${theme.primary}05`;
};

export const getPulseAnimation = (color, duration = 2) => {
  return {
    animation: `pulse ${duration}s cubic-bezier(0.4, 0, 0.6, 1) infinite`,
    backgroundColor: color
  };
};

export const getScaleAnimation = (scale = 1.03, duration = 300) => {
  return `transform ${duration}ms ease-in-out`;
};

export const getResponsiveClasses = (baseClasses, breakpoints = {}) => {
  const responsiveMap = { sm: 'sm:', md: 'md:', lg: 'lg:', xl: 'xl:' };
  let classes = baseClasses;
  Object.entries(breakpoints).forEach(([bp, bpClasses]) => {
    if (responsiveMap[bp]) classes += ` ${responsiveMap[bp]}${bpClasses}`;
  });
  return classes;
};

export const API_KEY = "YOUR_OPENAI_API_KEY_HERE";