const test = require('node:test');
const assert = require('node:assert');

process.env.TOKEN_ENCRYPTION_KEY = 'test-secret-key-for-unit-tests-only';
process.env.SANDBOX = 'true';

const store = require('../db/store');
const service = require('../services/integrationService');
const webhook = require('../security/webhook');
const { mapStatus, ERP_STATUS } = require('../providers/statusMapping');

const reset = () => {
  store.resetCache();
  const state = store.getState();
  state.marketplace_connections = {};
  state.sync_logs = [];
  state.sku_mappings = [];
  state.processed_orders = {};
  store.persist();
};

test.beforeEach(reset);

test('idempotensi: pesanan yang sama tidak terduplikasi', async () => {
  const first = await service.syncNow('shopee');
  assert.strictEqual(first.result, 'success');
  const state1 = store.getState();
  const count1 = Object.keys(state1.processed_orders).length;
  assert.ok(count1 > 0);

  const second = await service.syncNow('shopee');
  const state2 = store.getState();
  const count2 = Object.keys(state2.processed_orders).length;
  assert.strictEqual(count1, count2, 'jumlah order tidak bertambah pada sync kedua');
  assert.strictEqual(second.result, 'partial', 'sync kedua menghasilkan partial (semua duplikat)');
});

test('pemetaan status pesanan', () => {
  assert.strictEqual(mapStatus('shopee', 'READY_TO_SHIP'), ERP_STATUS.PACKING);
  assert.strictEqual(mapStatus('tiktokshop', 'SHIPPING'), ERP_STATUS.SHIPPED);
  assert.strictEqual(mapStatus('lazada', 'Completed'), ERP_STATUS.COMPLETED);
  assert.strictEqual(mapStatus('shopee', 'UNKNOWN'), 'Diproses');
});

test('verifikasi signature webhook', () => {
  const secret = 'webhook-secret';
  const payload = '{"event":"order"}';
  const good = webhook.sign({ payload, secret });
  assert.strictEqual(webhook.verify({ signature: good, payload, secret }), true);
  assert.strictEqual(webhook.verify({ signature: 'bad', payload, secret }), false);
  assert.strictEqual(webhook.verify({ signature: good, payload, secret: 'wrong' }), false);
});

test('refresh token sebelum kedaluwarsa', async () => {
  // Koneksi dengan token sudah kedaluwarsa
  await service.completeOAuth('shopee', { code: 'x', state: (() => {
    const r = service.startOAuth('shopee');
    return r.state;
  })() });
  const state = store.getState();
  state.marketplace_connections.shopee.token_expiry = Date.now() - 1000;
  state.marketplace_connections.shopee.status = 'connected';
  store.persist();

  await service.syncNow('shopee');
  const after = store.getState();
  assert.ok(after.marketplace_connections.shopee.token_expiry > Date.now(), 'token diperbarui');
});

test('getConnections tidak membocorkan token', async () => {
  const r = service.startOAuth('lazada');
  await service.completeOAuth('lazada', { code: 'x', state: r.state });
  const conns = service.getConnections();
  const json = JSON.stringify(conns);
  assert.ok(!json.includes('access_token'));
  assert.ok(!json.includes('refresh_token'));
});