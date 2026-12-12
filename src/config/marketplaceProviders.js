export const MARKETPLACE_PROVIDERS = {
  shopee: {
    id: 'shopee',
    name: 'Shopee',
    description: 'Sinkronkan pesanan, stok, dan pembayaran dari toko Shopee Anda.',
    logo: 'shopee.svg',
    brand: {
      buttonBg: '#EE4D2D',
      buttonHover: '#D63E20',
      buttonText: '#FFFFFF',
      accent: '#EE4D2D',
    },
    docs: 'https://open.shopee.com/documents',
    fields: [
      { name: 'partnerId', label: 'Partner ID', type: 'text', required: true },
      { name: 'shopId', label: 'Shop ID', type: 'text', required: true },
    ],
  },
  tiktokshop: {
    id: 'tiktokshop',
    name: 'TikTok Shop',
    description: 'Sinkronkan pesanan, stok, dan pembayaran dari TikTok Shop Anda.',
    logo: 'tiktokshop.svg',
    brand: {
      buttonBg: '#000000',
      buttonHover: '#1A1A1A',
      buttonText: '#FFFFFF',
      accent: '#25F4EE',
      accentAlt: '#FE2C55',
      glow: 'linear-gradient(135deg, #25F4EE 0%, #FE2C55 100%)',
    },
    docs: 'https://partner.tiktokshop.com/doc/page/262636',
    fields: [
      { name: 'shopId', label: 'Shop ID', type: 'text', required: true },
    ],
  },
  lazada: {
    id: 'lazada',
    name: 'Lazada',
    description: 'Sinkronkan pesanan, stok, dan pembayaran dari toko Lazada Anda.',
    logo: 'lazada.svg',
    brand: {
      buttonBg: '#F57224',
      buttonHover: '#D9611A',
      buttonText: '#FFFFFF',
      accent: '#F57224',
      accentAlt: '#0F146D',
    },
    docs: 'https://open.lazada.com/',
    fields: [
      { name: 'shopId', label: 'Shop ID', type: 'text', required: true },
    ],
  },
};

export const MARKETPLACE_ORDER = ['shopee', 'tiktokshop', 'lazada'];

export const COMING_SOON_PLATFORMS = [
  { id: 'tokopedia', name: 'Tokopedia', logo: 'tokopedia.svg' },
  { id: 'blibli', name: 'Blibli', logo: 'blibli.svg' },
  { id: 'bukalapak', name: 'Bukalapak', logo: 'bukalapak.svg' },
];

export const CONNECTION_STATUS = {
  disconnected: {
    key: 'disconnected',
    label: 'Belum Terhubung',
    color: '#94A3B8',
    bg: 'rgba(148,163,184,0.15)',
    icon: 'unlink',
  },
  connecting: {
    key: 'connecting',
    label: 'Menghubungkan',
    color: '#60A5FA',
    bg: 'rgba(96,165,250,0.15)',
    icon: 'loader',
  },
  connected: {
    key: 'connected',
    label: 'Terhubung',
    color: '#34D399',
    bg: 'rgba(52,211,153,0.15)',
    icon: 'check',
  },
  needs_reauth: {
    key: 'needs_reauth',
    label: 'Perlu Otorisasi Ulang',
    color: '#FBBF24',
    bg: 'rgba(251,191,36,0.15)',
    icon: 'alert',
  },
  error: {
    key: 'error',
    label: 'Error',
    color: '#F87171',
    bg: 'rgba(248,113,113,0.15)',
    icon: 'x',
  },
  pending_approval: {
    key: 'pending_approval',
    label: 'Menunggu Persetujuan API',
    color: '#A78BFA',
    bg: 'rgba(167,139,250,0.15)',
    icon: 'clock',
  },
};

export const SYNC_DATA_TYPES = [
  { key: 'orders', label: 'Pesanan' },
  { key: 'stock', label: 'Stok' },
  { key: 'prices', label: 'Harga' },
  { key: 'payouts', label: 'Pembayaran/Payout' },
];

export const getProvider = (id) => MARKETPLACE_PROVIDERS[id] || null;