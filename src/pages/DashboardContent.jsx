import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Briefcase, CreditCard, BellRing } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import DateFilter from '../components/DateFilter';
import RecentTransactions from '../components/RecentTransactions';
import ChartCard from '../components/charts/ChartCard';
import ChartTooltip from '../components/charts/ChartTooltip';
import { getChartTheme, platformColor } from '../config/chartTheme';
import { formatRupiahIdr, formatCompactRupiah } from '../utils/format';
import {
  getMonthlySeries,
  getPlatformSales,
  getTopProducts,
  getCashFlow,
  getWaterfall,
  getTargetVsActual,
  getHeatmap,
} from '../utils/financeData';

const RANGE_OPTIONS = [
  { key: '7H', months: 1 },
  { key: '30H', months: 1 },
  { key: '3B', months: 3 },
  { key: '12B', months: 12 },
];

const DashboardContent = ({ theme, allSales, allOrders, setActivePage, lowStockItems }) => {
  const [filter, setFilter] = useState('bulan_ini');
  const [range, setRange] = useState('12B');
  const [hidden, setHidden] = useState({});
  const [donutMode, setDonutMode] = useState('donut');

  const ct = useMemo(() => getChartTheme(theme), [theme]);
  const months = RANGE_OPTIONS.find((r) => r.key === range)?.months || 12;

  const monthly = useMemo(() => getMonthlySeries({ offlineSales: allSales, ecommerceOrders: allOrders, months }), [allSales, allOrders, months]);
  const platform = useMemo(() => getPlatformSales({ offlineSales: allSales, ecommerceOrders: allOrders }), [allSales, allOrders]);
  const topProducts = useMemo(() => getTopProducts({ offlineSales: allSales, ecommerceOrders: allOrders, n: 5 }), [allSales, allOrders]);
  const cashflow = useMemo(() => getCashFlow({ offlineSales: allSales, ecommerceOrders: allOrders, months: 6 }), [allSales, allOrders]);
  const waterfall = useMemo(() => getWaterfall({ offlineSales: allSales, ecommerceOrders: allOrders }), [allSales, allOrders]);
  const heatmap = useMemo(() => getHeatmap({ offlineSales: allSales, ecommerceOrders: allOrders }), [allSales, allOrders]);
  const target = useMemo(() => getTargetVsActual(monthly[monthly.length - 1]?.Pendapatan || 0, 10000000), [monthly]);

  const totals = useMemo(() => monthly.reduce((acc, m) => ({ rev: acc.rev + m.Pendapatan, exp: acc.exp + m.Pengeluaran }), { rev: 0, exp: 0 }), [monthly]);
  const profit = totals.rev - totals.exp;
  const hasData = totals.rev > 0 || totals.exp > 0;

  const toggleSeries = (key) => setHidden((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      <div className="flex items-center gap-4 mb-8">
        <DateFilter theme={theme} selectedFilter={filter} onFilterChange={(key) => { if (key !== 'custom') setFilter(key); }} />
      </div>

      {lowStockItems.length > 0 && (
        <div
          className="p-4 mb-6 rounded-lg flex items-start space-x-2 cursor-pointer"
          style={{ backgroundColor: 'rgba(239,68,68,0.12)', border: `1px solid ${theme.danger}`, color: theme.danger }}
          onClick={() => setActivePage('inventory')}
        >
          <BellRing size={20} />
          <p className="font-semibold text-sm">Peringatan: Ada {lowStockItems.length} produk dengan stok menipis! Klik untuk melihat.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <DashboardCard title="Total Pendapatan" value={formatRupiahIdr(totals.rev)} icon={TrendingUp} theme={theme} onClick={() => setActivePage('finance-pemasukan')} valueColor={ct.positive} />
        <DashboardCard title="Total Pengeluaran" value={formatRupiahIdr(totals.exp)} icon={TrendingDown} theme={theme} onClick={() => setActivePage('finance-pengeluaran')} valueColor={ct.negative} />
        <DashboardCard title="Laba Bersih" value={formatRupiahIdr(profit)} icon={Wallet} theme={theme} onClick={() => setActivePage('finance-dashboard')} valueColor={theme.text} />
        <DashboardCard title="Saldo Kas" value={formatRupiahIdr(cashflow[cashflow.length - 1]?.saldo || 0)} icon={Briefcase} theme={theme} onClick={() => setActivePage('finance-saldokas')} valueColor={ct.positive} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ChartCard
          title="Laba/Rugi Bulanan"
          subtitle={`Pendapatan vs Pengeluaran · ${months} bulan`}
          theme={theme}
          chartTheme={ct}
          empty={!hasData ? 'Belum ada data transaksi.' : null}
          ariaLabel="Grafik batang pendapatan dan pengeluaran bulanan dengan garis laba bersih"
          actions={
            <div className="flex items-center gap-1">
              {RANGE_OPTIONS.map((r) => (
                <button key={r.key} onClick={() => setRange(r.key)}
                  className="text-xs px-2 py-1 rounded-md font-medium"
                  style={{ backgroundColor: range === r.key ? theme.accent : 'transparent', color: range === r.key ? theme.accentForeground : theme.accent }}>
                  {r.key}
                </button>
              ))}
            </div>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthly} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
              <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="month" stroke={ct.axis} tick={{ fontSize: 12 }} />
              <YAxis stroke={ct.axis} tick={{ fontSize: 12 }} tickFormatter={formatCompactRupiah} width={64} />
              <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} showDelta />} />
              <Legend onClick={(e) => toggleSeries(e.dataKey)} wrapperStyle={{ cursor: 'pointer', fontSize: 12 }} />
              <ReferenceLine y={0} stroke={ct.axis} />
              {!hidden.Pendapatan && <Bar dataKey="Pendapatan" fill={ct.positive} radius={[3, 3, 0, 0]} {...ct.animation} />}
              {!hidden.Pengeluaran && <Bar dataKey="Pengeluaran" fill={ct.negative} radius={[3, 3, 0, 0]} {...ct.animation} />}
              {!hidden.LabaBersih && <Line type="monotone" dataKey="LabaBersih" stroke={ct.series[1]} strokeWidth={2} dot={false} {...ct.animation} />}
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Penjualan per Platform"
          subtitle="Kontribusi tiap kanal penjualan"
          theme={theme}
          chartTheme={ct}
          empty={platform.length === 0 ? 'Belum ada penjualan.' : null}
          ariaLabel="Diagram penjualan per platform e-commerce dan toko fisik"
          actions={
            <div className="flex items-center gap-1">
              <button onClick={() => setDonutMode('donut')} className="text-xs px-2 py-1 rounded-md font-medium" style={{ backgroundColor: donutMode === 'donut' ? theme.accent : 'transparent', color: donutMode === 'donut' ? theme.accentForeground : theme.accent }}>Donut</button>
              <button onClick={() => setDonutMode('bar')} className="text-xs px-2 py-1 rounded-md font-medium" style={{ backgroundColor: donutMode === 'bar' ? theme.accent : 'transparent', color: donutMode === 'bar' ? theme.accentForeground : theme.accent }}>Bar</button>
            </div>
          }
        >
          {donutMode === 'donut' ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={platform} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={1} stroke={theme.surface} {...ct.animation}>
                  {platform.map((p) => <Cell key={p.name} fill={platformColor(ct, p.name)} />)}
                </Pie>
                <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platform} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" horizontal={false} />
                <XAxis type="number" stroke={ct.axis} tick={{ fontSize: 11 }} tickFormatter={formatCompactRupiah} />
                <YAxis type="category" dataKey="name" stroke={ct.axis} tick={{ fontSize: 11 }} width={70} />
                <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} />} />
                <Bar dataKey="value" radius={[0, 3, 3, 0]} {...ct.animation}>
                  {platform.map((p) => <Cell key={p.name} fill={platformColor(ct, p.name)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
          <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
            {platform.map((p) => (
              <div key={p.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 truncate" style={{ color: ct.textSecondary }}>
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: platformColor(ct, p.name) }} />
                  {p.name}
                </span>
                <span className="font-semibold" style={{ color: ct.text }}>{p.pct.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ChartCard title="Waterfall Laba Bersih" subtitle="Pendapatan → HPP → Biaya → Laba" theme={theme} chartTheme={ct} empty={!hasData ? 'Belum ada data.' : null} ariaLabel="Diagram waterfall laba bersih">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterfall} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
              <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="name" stroke={ct.axis} tick={{ fontSize: 11 }} />
              <YAxis stroke={ct.axis} tick={{ fontSize: 11 }} tickFormatter={formatCompactRupiah} width={64} />
              <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} />} />
              <Bar dataKey="value" radius={[3, 3, 0, 0]} {...ct.animation}>
                {waterfall.map((w) => <Cell key={w.name} fill={w.value < 0 ? ct.negative : ct.positive} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Arus Kas" subtitle="Saldo berjalan (6 bulan)" theme={theme} chartTheme={ct} empty={!hasData ? 'Belum ada data.' : null} ariaLabel="Grafik arus kas saldo berjalan">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={cashflow} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
              <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="month" stroke={ct.axis} tick={{ fontSize: 12 }} />
              <YAxis stroke={ct.axis} tick={{ fontSize: 11 }} tickFormatter={formatCompactRupiah} width={64} />
              <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} />} />
              <Line type="monotone" dataKey="saldo" stroke={ct.series[2]} strokeWidth={2} dot={false} {...ct.animation} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ChartCard title="Target vs Aktual" subtitle="Pendapatan bulan ini" theme={theme} chartTheme={ct} ariaLabel="Target bulanan vs aktual">
          <div className="flex flex-col justify-center gap-3 h-full">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs" style={{ color: ct.textSecondary }}>Aktual</div>
                <div className="text-xl font-bold" style={{ color: ct.text }}>{formatRupiahIdr(target.actual)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs" style={{ color: ct.textSecondary }}>Target</div>
                <div className="text-sm font-semibold" style={{ color: ct.textSecondary }}>{formatRupiahIdr(target.target)}</div>
              </div>
            </div>
            <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: theme.surface }}>
              <div className="h-full rounded-full" style={{ width: `${target.pct}%`, backgroundColor: ct.positive }} />
            </div>
            <div className="text-xs" style={{ color: ct.textSecondary }}>{target.pct.toFixed(0)}% tercapai</div>
          </div>
        </ChartCard>

        <ChartCard title="Top 5 Produk (Omzet)" subtitle="Berdasarkan omzet" theme={theme} chartTheme={ct} empty={topProducts.length === 0 ? 'Belum ada produk.' : null} ariaLabel="Top 5 produk berdasarkan omzet">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" horizontal={false} />
              <XAxis type="number" stroke={ct.axis} tick={{ fontSize: 11 }} tickFormatter={formatCompactRupiah} />
              <YAxis type="category" dataKey="name" stroke={ct.axis} tick={{ fontSize: 11 }} width={110} />
              <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} />} />
              <Bar dataKey="omzet" fill={ct.series[0]} radius={[0, 3, 3, 0]} {...ct.animation} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Heatmap Penjualan (Hari × Jam)" subtitle="Jam sibuk berdasarkan transaksi" theme={theme} chartTheme={ct} ariaLabel="Heatmap penjualan per hari dan jam">
        <div className="overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="grid grid-cols-24 gap-px text-[9px]" style={{ gridTemplateColumns: 'repeat(24, minmax(0,1fr))' }}>
              {Array.from({ length: 24 }).map((_, h) => <div key={`h-${h}`} className="text-center" style={{ color: ct.textMuted }}>{h % 3 === 0 ? h : ''}</div>)}
            </div>
            {heatmap.map((row) => (
              <div key={row.day} className="grid gap-px items-center" style={{ gridTemplateColumns: 'repeat(24, minmax(0,1fr))' }}>
                {row.values.map((v, h) => {
                  const max = Math.max(1, ...heatmap.flatMap((r) => r.values));
                  const intensity = v / max;
                  return <div key={`${row.day}-${h}`} title={`${row.day} ${h}:00 — ${formatRupiahIdr(v)}`} style={{ height: 14, borderRadius: 2, backgroundColor: v === 0 ? theme.surface : `color-mix(in srgb, ${ct.positive} ${Math.round(intensity * 100)}%, ${theme.surface})` }} />;
                })}
              </div>
            ))}
            <div className="flex items-center justify-between mt-2 text-[10px]" style={{ color: ct.textMuted }}>
              <span>{heatmap.map((r) => r.day).join(' · ')}</span>
              <span>0:00 — 23:00</span>
            </div>
          </div>
        </div>
      </ChartCard>

      <div className="mt-8">
        <RecentTransactions theme={theme} transactions={[]} onViewTransaction={() => {}} onEditTransaction={() => {}} setActivePage={setActivePage} />
      </div>
    </>
  );
};

export default DashboardContent;