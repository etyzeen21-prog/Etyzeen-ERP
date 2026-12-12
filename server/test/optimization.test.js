const test = require('node:test');
const assert = require('node:assert');
const { computeNetRevenue, reconcilePayout, detectRepeatedFailures } = require('../services/optimization');

test('net revenue setelah fee', () => {
  const r = computeNetRevenue({ grossRevenue: 1000000, platformFee: 50000, serviceFee: 10000, refund: 20000 });
  assert.strictEqual(r.net, 920000);
});

test('rekonsiliasi payout cocok', () => {
  const r = reconcilePayout({ payoutAmount: 980000, journalSales: 1000000, fee: 20000 });
  assert.strictEqual(r.expected, 980000);
  assert.strictEqual(r.matched, true);
});

test('rekonsiliasi payout selisih', () => {
  const r = reconcilePayout({ payoutAmount: 970000, journalSales: 1000000, fee: 20000 });
  assert.strictEqual(r.matched, false);
  assert.strictEqual(r.diff, -10000);
});

test('deteksi kegagalan berulang', () => {
  const logs = [
    { platform: 'shopee', type: 'orders', result: 'failed' },
    { platform: 'shopee', type: 'orders', result: 'failed' },
    { platform: 'shopee', type: 'orders', result: 'failed' },
    { platform: 'lazada', type: 'stock', result: 'failed' },
  ];
  const alerts = detectRepeatedFailures(logs, 3);
  assert.strictEqual(alerts.length, 1);
  assert.strictEqual(alerts[0].key, 'shopee:orders');
});