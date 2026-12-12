const crypto = require('crypto');
const { getState, persist } = require('../db/store');
const { encrypt, decrypt } = require('../security/crypto');
const { createProvider } = require('../providers');

const oauthStates = new Map();
const STATE_TTL_MS = 10 * 60 * 1000;

const now = () => Date.now();

const publicConnection = (conn) => {
  if (!conn) return { status: 'disconnected', storeName: null, lastSync: null, settings: null, tokenExpired: false };
  return {
    status: conn.status,
    storeName: conn.storeName || null,
    lastSync: conn.last_sync_at ? new Date(conn.last_sync_at).toISOString() : null,
    settings: conn.settings || { orders: true, stock: true, prices: true, payouts: false },
    tokenExpired: conn.token_expiry ? conn.token_expiry <= now() : false,
  };
};

const getConnections = () => {
  const state = getState();
  const out = {};
  Object.keys(state.marketplace_connections).forEach((platform) => {
    out[platform] = publicConnection(state.marketplace_connections[platform]);
  });
  return out;
};

const addLog = (platform, type, result, message) => {
  const state = getState();
  state.sync_logs.unshift({
    id: `log-${now()}-${Math.floor(Math.random() * 1000)}`,
    platform,
    type,
    result,
    message,
    created_at: now(),
  });
  state.sync_logs = state.sync_logs.slice(0, 200);
  persist();
};

const getLogs = () => {
  return getState().sync_logs.map((l) => ({
    id: l.id,
    platform: l.platform,
    type: l.type,
    result: l.result,
    message: l.message,
    time: new Date(l.created_at).toISOString(),
  }));
};

const startOAuth = (platform) => {
  const provider = createProvider(platform);
  const state = crypto.randomBytes(16).toString('hex');
  oauthStates.set(state, { platform, expires: now() + STATE_TTL_MS });
  const sandbox = provider.isSandbox();
  const authorizeUrl = sandbox
    ? `https://sandbox.local/oauth/${platform}/authorize?state=${state}`
    : `https://real.example/oauth/${platform}/authorize?state=${state}`;
  return { state, authorizeUrl, sandbox };
};

const completeOAuth = async (platform, { code, state }) => {
  const record = oauthStates.get(state);
  if (!record || record.expires < now()) {
    throw new Error('Invalid or expired OAuth state');
  }
  oauthStates.delete(state);
  if (record.platform !== platform) throw new Error('State platform mismatch');

  const provider = createProvider(platform);
  const result = await provider.connect();
  const stateDb = getState();
  const existing = stateDb.marketplace_connections[platform] || {};
  stateDb.marketplace_connections[platform] = {
    id: platform,
    store_name: result.storeName,
    status: 'connected',
    scopes: result.scopes || [],
    access_token: encrypt(result.accessToken),
    refresh_token: encrypt(result.refreshToken),
    token_expiry: now() + (result.expiresIn || 3600) * 1000,
    last_sync_at: existing.last_sync_at || now(),
    settings: existing.settings || { orders: true, stock: true, prices: true, payouts: false },
    created_at: existing.created_at || now(),
    updated_at: now(),
  };
  persist();
  addLog(platform, 'orders', 'success', 'Koneksi berhasil dibuat.');
  return publicConnection(stateDb.marketplace_connections[platform]);
};

const refreshTokenIfNeeded = async (platform) => {
  const state = getState();
  const conn = state.marketplace_connections[platform];
  if (!conn || conn.status !== 'connected') return;
  const bufferMs = 5 * 60 * 1000;
  if (conn.token_expiry && conn.token_expiry - bufferMs <= now()) {
    const provider = createProvider(platform);
    const refreshed = await provider.refreshToken();
    conn.access_token = encrypt(refreshed.accessToken);
    conn.refresh_token = encrypt(refreshed.refreshToken);
    conn.token_expiry = now() + (refreshed.expiresIn || 3600) * 1000;
    conn.updated_at = now();
    persist();
  }
};

const syncPlatform = async (platform, type = 'orders') => {
  await refreshTokenIfNeeded(platform);
  const provider = createProvider(platform);
  const state = getState();
  let result = 'success';
  let message = '';
  try {
    if (type === 'orders') {
      const orders = await provider.syncOrders();
      let imported = 0;
      let skipped = 0;
      orders.forEach((o) => {
        const key = `${platform}:${o.order_id}`;
        if (state.processed_orders[key]) {
          skipped += 1;
          return;
        }
        state.processed_orders[key] = { platform, order_id: o.order_id, created_at: now() };
        imported += 1;
      });
      message = `${imported} pesanan baru diimpor, ${skipped} duplikat dilewati.`;
      result = skipped > 0 && imported === 0 ? 'partial' : 'success';
    } else if (type === 'stock') {
      const stock = await provider.syncStock();
      message = `Stok ${stock.length} SKU diperbarui.`;
    } else if (type === 'prices') {
      const prices = await provider.syncPrices();
      message = `Harga ${prices.length} produk disinkronkan.`;
    } else {
      message = 'Payout disinkronkan (stub).';
    }
    const conn = state.marketplace_connections[platform];
    if (conn) {
      conn.last_sync_at = now();
      conn.updated_at = now();
    }
    persist();
    addLog(platform, type, result, message);
    return { result, message };
  } catch (e) {
    addLog(platform, type, 'failed', e.message);
    return { result: 'failed', message: e.message };
  }
};

const syncNow = async (platform) => {
  if (platform) return syncPlatform(platform, 'orders');
  const results = {};
  for (const p of Object.keys(getState().marketplace_connections)) {
    results[p] = await syncPlatform(p, 'orders');
  }
  return results;
};

const updateSettings = (platform, settings) => {
  const state = getState();
  const conn = state.marketplace_connections[platform];
  if (!conn) return publicConnection(null);
  conn.settings = { ...(conn.settings || {}), ...settings };
  conn.updated_at = now();
  persist();
  return publicConnection(conn);
};

const disconnect = (platform) => {
  const state = getState();
  delete state.marketplace_connections[platform];
  persist();
  addLog(platform, 'orders', 'success', 'Koneksi diputus.');
  return { success: true };
};

const getSkuMappings = () => getState().sku_mappings;

const saveSkuMappings = (mappings) => {
  const state = getState();
  state.sku_mappings = mappings.map((m) => ({
    id: m.id || `${m.platform}:${m.marketplaceSku}`,
    platform: m.platform,
    marketplace_sku: m.marketplaceSku,
    erp_product_id: m.erpProductId || '',
    matched: m.matched ? 1 : 0,
  }));
  persist();
  return state.sku_mappings;
};

const verifyWebhook = (platform, { signature, payload, secret }) => {
  const provider = createProvider(platform);
  return provider.verifyWebhook({ signature, payload, secret });
};

module.exports = {
  getConnections,
  getLogs,
  startOAuth,
  completeOAuth,
  syncNow,
  updateSettings,
  disconnect,
  getSkuMappings,
  saveSkuMappings,
  verifyWebhook,
  addLog,
};