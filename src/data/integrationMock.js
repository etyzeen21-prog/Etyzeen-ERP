import { MARKETPLACE_ORDER } from '../config/marketplaceProviders';

export const buildMockConnections = () => {
  const now = Date.now();
  const base = {
    settings: { orders: true, stock: true, prices: true, payouts: false },
  };
  return {
    shopee: {
      ...base,
      status: 'connected',
      storeName: 'Toko Sahabat Digital',
      lastSync: new Date(now - 5 * 60 * 1000).toISOString(),
      tokenExpired: false,
      settings: { orders: true, stock: true, prices: true, payouts: true },
    },
    tiktokshop: {
      ...base,
      status: 'needs_reauth',
      storeName: 'Sahabat Digital Official',
      lastSync: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      tokenExpired: true,
    },
    lazada: {
      ...base,
      status: 'disconnected',
      storeName: null,
      lastSync: null,
      tokenExpired: false,
    },
  };
};

export const buildMockLogs = () => {
  const now = Date.now();
  return [
    {
      id: 'log-1',
      time: new Date(now - 5 * 60 * 1000).toISOString(),
      platform: 'shopee',
      type: 'orders',
      result: 'success',
      message: '12 pesanan baru berhasil diimpor.',
    },
    {
      id: 'log-2',
      time: new Date(now - 40 * 60 * 1000).toISOString(),
      platform: 'shopee',
      type: 'stock',
      result: 'partial',
      message: '8 dari 10 SKU diperbarui; 2 SKU tidak ditemukan di ERP.',
    },
    {
      id: 'log-3',
      time: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      platform: 'tiktokshop',
      type: 'orders',
      result: 'failed',
      message: 'Token kedaluwarsa. Perlu otorisasi ulang.',
    },
    {
      id: 'log-4',
      time: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
      platform: 'lazada',
      type: 'prices',
      result: 'success',
      message: 'Harga 24 produk disinkronkan.',
    },
  ];
};

export const mockSkuMappings = () => {
  const rows = [];
  MARKETPLACE_ORDER.forEach((platform, pi) => {
    for (let i = 1; i <= 4; i += 1) {
      rows.push({
        id: `${platform}-${i}`,
        platform,
        marketplaceSku: `${platform.toUpperCase()}-SKU-${1000 + i}`,
        marketplaceName: `Produk Marketplace ${i} (${platform})`,
        erpProductId: i <= 2 ? `ERP-${String(i).padStart(3, '0')}` : '',
        erpProductName: i <= 2 ? ['Headphone Nirkabel', 'Smartwatch'][i - 1] : '',
        matched: i <= 2,
      });
    }
  });
  return rows;
};