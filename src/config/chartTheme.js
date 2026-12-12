export const PLATFORM_BRAND = {
  shopee: { base: '#EE4D2D', light: '#FF6B45' },
  tiktokshop: { base: '#25F4EE', alt: '#FE2C55' },
  lazada: { base: '#F57224', alt: '#0F146D' },
  offline: { base: '#14B8A6' },
  other: { base: '#8B5CF6' },
};

export const getChartTheme = (theme) => {
  const isDark = theme.name === 'Dark';
  return {
    isDark,
    series: [theme.accent, '#8B5CF6', '#F59E0B', '#14B8A6', '#EC4899', '#6366F1'],
    positive: theme.success,
    negative: theme.danger,
    neutral: theme.textMuted,
    grid: theme.border,
    axis: theme.textMuted,
    tooltipBg: theme.surfaceElevated,
    tooltipBorder: theme.border,
    text: theme.text,
    textSecondary: theme.textSecondary,
    platform: {
      shopee: isDark ? PLATFORM_BRAND.shopee.light : PLATFORM_BRAND.shopee.base,
      tiktokshop: PLATFORM_BRAND.tiktokshop.base,
      tiktokshopAlt: PLATFORM_BRAND.tiktokshop.alt,
      lazada: PLATFORM_BRAND.lazada.base,
      offline: PLATFORM_BRAND.offline.base,
      other: PLATFORM_BRAND.other.base,
    },
    animation: { animationBegin: 0, animationDuration: 300, animationEasing: 'ease-out' },
  };
};

export const platformColor = (chartTheme, name) => {
  const key = String(name || '').toLowerCase();
  if (key.includes('shopee')) return chartTheme.platform.shopee;
  if (key.includes('tiktok')) return chartTheme.platform.tiktokshop;
  if (key.includes('lazada')) return chartTheme.platform.lazada;
  if (key.includes('fisik') || key.includes('offline')) return chartTheme.platform.offline;
  return chartTheme.platform.other;
};