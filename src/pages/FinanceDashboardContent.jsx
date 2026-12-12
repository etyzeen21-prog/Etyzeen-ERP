import React, { useMemo } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Briefcase } from 'lucide-react';
import ChartCard from '../components/charts/ChartCard';
import ChartTooltip from '../components/charts/ChartTooltip';
import { getChartTheme } from '../config/chartTheme';
import { formatRupiahIdr, formatCompactRupiah } from '../utils/format';
import { getMonthlySeries, getCashFlow } from '../utils/financeData';

const FinanceDashboardContent = ({ theme, financialSummary, allSales, allOrders }) => {
  const ct = useMemo(() => getChartTheme(theme), [theme]);
  const monthly = useMemo(() => getMonthlySeries({ offlineSales: allSales, ecommerceOrders: allOrders, months: 12 }), [allSales, allOrders]);
  const cashflow = useMemo(() => getCashFlow({ offlineSales: allSales, ecommerceOrders: allOrders, months: 6 }), [allSales, allOrders]);
  const totals = monthly.reduce((a, m) => ({ rev: a.rev + m.Pendapatan, exp: a.exp + m.Pengeluaran }), { rev: 0, exp: 0 });
  const hasData = totals.rev > 0 || totals.exp > 0;

  const cards = [
    { title: 'Total Pendapatan', value: formatRupiahIdr(totals.rev), icon: TrendingUp, color: ct.positive },
    { title: 'Total Pengeluaran', value: formatRupiahIdr(totals.exp), icon: TrendingDown, color: ct.negative },
    { title: 'Laba Bersih', value: formatRupiahIdr(totals.rev - totals.exp), icon: Wallet, color: theme.text },
    { title: 'Saldo Kas', value: formatRupiahIdr(cashflow[cashflow.length - 1]?.saldo || 0), icon: Briefcase, color: ct.positive },
  ];

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((c) => (
          <div key={c.title} className="p-5 rounded-xl shadow-lg flex flex-col justify-between" style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}` }}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: theme.accent }}>{c.title}</h3>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.surface }}>
                <c.icon style={{ color: theme.text }} size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold whitespace-nowrap overflow-hidden text-ellipsis" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      <ChartCard
        title="Laba/Rugi Bulanan"
        subtitle="Pendapatan vs Pengeluaran · 12 bulan"
        theme={theme}
        chartTheme={ct}
        empty={!hasData ? 'Belum ada data transaksi.' : null}
        ariaLabel="Grafik batang pendapatan dan pengeluaran bulanan dengan garis laba bersih"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={monthly} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
            <CartesianGrid stroke={ct.grid} strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey="month" stroke={ct.axis} tick={{ fontSize: 12 }} />
            <YAxis stroke={ct.axis} tick={{ fontSize: 12 }} tickFormatter={formatCompactRupiah} width={64} />
            <Tooltip content={<ChartTooltip theme={theme} chartTheme={ct} showDelta />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <ReferenceLine y={0} stroke={ct.axis} />
            <Bar dataKey="Pendapatan" fill={ct.positive} radius={[3, 3, 0, 0]} {...ct.animation} />
            <Bar dataKey="Pengeluaran" fill={ct.negative} radius={[3, 3, 0, 0]} {...ct.animation} />
            <Line type="monotone" dataKey="LabaBersih" stroke={ct.series[1]} strokeWidth={2} dot={false} {...ct.animation} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
    </>
  );
};

export default FinanceDashboardContent;