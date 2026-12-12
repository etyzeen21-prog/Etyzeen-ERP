/**
 * FASE 4 (opsional):
 * - Rekonsiliasi payout marketplace vs jurnal penjualan
 * - Net revenue setelah fee
 * - Deteksi kegagalan sync berulang (notifikasi)
 * - Stub integrasi bank / payment gateway
 */

const STUB_BANK = {
  providers: ['midtrans', 'xendit'],
  connect() {
    return Promise.resolve({ status: 'pending_approval', message: 'Menunggu persetujuan API bank/payment gateway.' });
  },
};

const computeNetRevenue = ({ grossRevenue = 0, platformFee = 0, serviceFee = 0, refund = 0 }) => {
  const net = grossRevenue - platformFee - serviceFee - refund;
  return { grossRevenue, platformFee, serviceFee, refund, net };
};

const reconcilePayout = ({ payoutAmount = 0, journalSales = 0, fee = 0 }) => {
  const expected = journalSales - fee;
  const diff = payoutAmount - expected;
  return {
    payoutAmount,
    journalSales,
    fee,
    expected,
    diff,
    matched: Math.abs(diff) < 1,
  };
};

const detectRepeatedFailures = (logs = [], threshold = 3) => {
  const counts = {};
  logs.forEach((l) => {
    if (l.result === 'failed') {
      const key = `${l.platform}:${l.type}`;
      counts[key] = (counts[key] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .filter(([, c]) => c >= threshold)
    .map(([key, count]) => ({ key, count, notify: true }));
};

module.exports = { STUB_BANK, computeNetRevenue, reconcilePayout, detectRepeatedFailures };