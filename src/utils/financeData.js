import dummyExpenses from '../data/dummyExpenses.json';

const parseAmount = (v) => {
  if (typeof v === 'number') return v;
  const n = Number(String(v || '').replace(/[^0-9]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const LS_MANUAL_INCOME = 'income_manual_entries';

const loadManualIncome = () => {
  try {
    const raw = localStorage.getItem(LS_MANUAL_INCOME);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const buildIncomes = (offlineSales = [], ecommerceOrders = {}) => {
  const rows = [];
  (offlineSales || []).forEach((s) => {
    rows.push({ date: s.date, amount: parseAmount(s.total), platform: 'offline', productName: s.productName || 'Penjualan Offline' });
  });
  const eco = ecommerceOrders ? Object.values(ecommerceOrders).flat() : [];
  eco.forEach((o) => {
    rows.push({ date: o.date, amount: parseAmount(o.total), platform: o.platform || 'ecommerce', productName: o.productName || 'Produk' });
  });
  loadManualIncome().forEach((m) => {
    rows.push({ date: m.date, amount: parseAmount(m.amount), platform: 'manual', productName: m.description || 'Pemasukan Manual' });
  });
  return rows;
};

export const buildExpenses = () => {
  try {
    return (dummyExpenses || []).map((e) => ({ date: e.date, amount: parseAmount(e.amount), category: e.category || 'Lainnya' }));
  } catch (err) {
    return [];
  }
};

const monthKey = (d) => {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

const lastMonths = (n) => {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('id-ID', { month: 'short' }) });
  }
  return out;
};

export const getMonthlySeries = ({ offlineSales, ecommerceOrders, months = 12 }) => {
  const incomes = buildIncomes(offlineSales, ecommerceOrders);
  const expenses = buildExpenses();
  const buckets = lastMonths(months).map((m) => ({ key: m.key, month: m.label, Pendapatan: 0, Pengeluaran: 0, LabaBersih: 0 }));
  const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
  incomes.forEach((r) => { const k = monthKey(r.date); if (map[k]) map[k].Pendapatan += r.amount; });
  expenses.forEach((r) => { const k = monthKey(r.date); if (map[k]) map[k].Pengeluaran += r.amount; });
  buckets.forEach((b) => { b.LabaBersih = b.Pendapatan - b.Pengeluaran; });
  return buckets;
};

export const getPlatformSales = ({ offlineSales, ecommerceOrders }) => {
  const incomes = buildIncomes(offlineSales, ecommerceOrders);
  const groups = {};
  incomes.forEach((r) => {
    const name = r.platform === 'offline' ? 'Toko Fisik' : r.platform;
    groups[name] = (groups[name] || 0) + r.amount;
  });
  const total = Object.values(groups).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(groups).map(([name, value]) => ({ name, value, pct: (value / total) * 100 }));
};

export const getTopProducts = ({ offlineSales, ecommerceOrders, n = 5 }) => {
  const incomes = buildIncomes(offlineSales, ecommerceOrders);
  const groups = {};
  incomes.forEach((r) => { groups[r.productName] = (groups[r.productName] || 0) + r.amount; });
  return Object.entries(groups)
    .map(([name, omzet]) => ({ name, omzet }))
    .sort((a, b) => b.omzet - a.omzet)
    .slice(0, n);
};

export const getCashFlow = ({ offlineSales, ecommerceOrders, months = 6, opening = 0 }) => {
  const series = getMonthlySeries({ offlineSales, ecommerceOrders, months });
  let balance = opening;
  return series.map((m) => {
    balance += m.LabaBersih;
    return { month: m.month, saldo: balance };
  });
};

export const getWaterfall = ({ offlineSales, ecommerceOrders }) => {
  const incomes = buildIncomes(offlineSales, ecommerceOrders);
  const expenses = buildExpenses();
  const revenue = incomes.reduce((s, r) => s + r.amount, 0);
  const hpp = expenses.filter((e) => /hpp|harga pokok|cogs/i.test(e.category)).reduce((s, e) => s + e.amount, 0);
  const opex = expenses.filter((e) => !/hpp|harga pokok|cogs/i.test(e.category)).reduce((s, e) => s + e.amount, 0);
  const fee = 0;
  const net = revenue - hpp - opex - fee;
  return [
    { name: 'Pendapatan', value: revenue, type: 'total' },
    { name: 'HPP', value: -hpp, type: 'delta' },
    { name: 'Biaya Operasional', value: -opex, type: 'delta' },
    { name: 'Fee Marketplace', value: -fee, type: 'delta' },
    { name: 'Laba Bersih', value: net, type: 'total' },
  ];
};

export const getTargetVsActual = (actual, target) => ({
  actual,
  target,
  pct: target > 0 ? Math.min((actual / target) * 100, 100) : 0,
});

export const getHeatmap = ({ offlineSales, ecommerceOrders }) => {
  const incomes = buildIncomes(offlineSales, ecommerceOrders);
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const grid = days.map((d) => ({ day: d, values: Array.from({ length: 24 }, () => 0) }));
  incomes.forEach((r) => {
    const date = new Date(r.date);
    if (Number.isNaN(date.getTime())) return;
    grid[date.getDay()].values[date.getHours()] += r.amount;
  });
  return grid;
};