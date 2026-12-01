import React, { useMemo } from 'react';
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  MinusCircle,
  LineChart,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const toNumberFromRupiah = (value) => {
  // expects "Rp 45jt" or "Rp 1.500.000" or "Rp 12,3"
  if (!value) return 0;
  if (typeof value === 'number') return value;
  const s = String(value).trim();

  // handle "jt" / "m" shorthand
  if (s.toLowerCase().includes('jt')) {
    const num = parseFloat(s.replace(/[^0-9.,]/g, '').replace(',', '.'));
    return Number.isFinite(num) ? num * 1_000_000 : 0;
  }
  if (s.toLowerCase().includes('m')) {
    const num = parseFloat(s.replace(/[^0-9.,]/g, '').replace(',', '.'));
    return Number.isFinite(num) ? num * 1_000_000 : 0;
  }

  const num = parseFloat(s.replace(/[^0-9.,]/g, '').replace(',', '.'));
  return Number.isFinite(num) ? num : 0;
};

const formatCompactRupiah = (n) => {
  // n as number
  if (!Number.isFinite(n)) return 'Rp 0';
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}jt`;
  if (n >= 1_000) return `Rp ${(n / 1_000).toFixed(1).replace(/\.0$/, '')}rb`;
  return `Rp ${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
};

const SaldoKasContent = ({ theme, financialSummary }) => {
  const cashNow = useMemo(() => toNumberFromRupiah(financialSummary?.cash), [financialSummary]);

  // Dummy: 7 hari terakhir (bisa Anda nanti ganti dengan data real)
  const trend7Days = useMemo(() => {
    const base = cashNow || 50_000_000;
    const points = [
      base * 0.98,
      base * 0.99,
      base * 1.01,
      base * 1.00,
      base * 1.03,
      base * 1.02,
      base * 1.04,
    ];
    return points.map((v, i) => ({
      day: `D${i + 1}`,
      value: Math.round(v),
    }));
  }, [cashNow]);

  const trendDeltaPercent = useMemo(() => {
    const last = trend7Days[trend7Days.length - 1]?.value ?? 0;
    const prev = trend7Days[0]?.value ?? 0;
    if (!prev) return 0;
    return ((last - prev) / prev) * 100;
  }, [trend7Days]);

  const conditionBadge = useMemo(() => {
    // Spec: default "Kondisi Kas: Aman" (green soft). Logic nanti bisa dibuat dari data real.
    return {
      label: 'Kondisi Kas: Aman',
      tone: 'safe',
    };
  }, []);

  // Dummy breakdown
  const breakdown = useMemo(() => {
    const base = cashNow || 50_000_000;
    const bank = base * 0.9; // 90%
    const cashPhysical = base * 0.1; // 10%
    return [
      { label: 'Bank', value: bank },
      { label: 'Kas Fisik', value: cashPhysical },
    ];
  }, [cashNow]);

  const sparkData = useMemo(
    () =>
      trend7Days.map((p) => ({
        ...p,
        // Normalize to show within chart area (optional)
        value: p.value,
      })),
    [trend7Days]
  );

  const isUp = trendDeltaPercent >= 0;
  const deltaText = `${isUp ? '↑' : '↓'} ${Math.abs(trendDeltaPercent).toFixed(1)}% vs bulan lalu`;

  return (
    <div className="p-6 rounded-xl shadow-lg" style={{ backgroundColor: theme?.secondary }}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-bold" style={{ color: theme?.text }}>
            Saldo Kas
          </h3>
          <p className="mb-1 font-medium" style={{ color: theme?.accent }}>
            Ringkasan kas masuk/keluar dan kondisi kesehatan keuangan.
          </p>
        </div>

        <div
          className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap"
          style={{
            backgroundColor: 'rgba(16,185,129,0.12)',
            color: 'rgb(52,211,153)',
            border: '1px solid rgba(16,185,129,0.35)',
          }}
        >
          {conditionBadge.label}
        </div>
      </div>

      {/* Main Card */}
      <div
        className="relative p-6 rounded-2xl border border-white/5 overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(96,165,250,0.12)] hover:-translate-y-[1px]"
        style={{
          backgroundColor: 'rgba(2,6,23,0.75)', // slate-900/80-ish
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderColor: theme?.subtle || 'rgba(255,255,255,0.06)',
        }}
      >
        {/* Subtle glow/gradient corner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${theme?.accent}55 0%, transparent 65%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-14 h-48 w-48 rounded-full"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${theme?.special}40 0%, transparent 70%)`,
          }}
        />

        {/* Header row: label + growth */}
        <div className="relative z-10 flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme?.accent, opacity: 0.8 }}>
              Total Saldo Kas
            </div>

            <div className="mt-2 flex items-end gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl"
                style={{ backgroundColor: theme?.special }}>
                <Briefcase size={22} color={theme?.text} />
              </div>

              <div>
                <div
                  className="text-3xl font-bold whitespace-nowrap overflow-hidden text-ellipsis"
                  style={{
                    color: theme?.accent || '#60a5fa',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                  }}
                >
                  {financialSummary?.cash || 'Rp 0'}
                </div>

                <div className="mt-1 text-sm font-semibold" style={{ color: theme?.text, opacity: 0.9 }}>
                  <span className="inline-flex items-center gap-2">
                    {isUp ? <TrendingUp size={16} style={{ color: 'rgb(52,211,153)' }} /> : <TrendingDown size={16} style={{ color: 'rgb(248,113,113)' }} />}
                    <span style={{ color: isUp ? 'rgb(52,211,153)' : 'rgb(248,113,113)' }}>{deltaText}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mini chart */}
          <div className="w-44 sm:w-56 md:w-72 h-20">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={sparkData}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,23,42,0.92)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: theme?.text,
                    backdropFilter: 'blur(8px)',
                  }}
                  labelStyle={{ color: theme?.accent }}
                  formatter={(value) => [formatCompactRupiah(value), 'Saldo']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={theme?.accent || '#60a5fa'}
                  strokeWidth={2}
                  dot={false}
                />
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => window.location.hash = '#/finance-pemasukan'}
            className="group flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all duration-200 hover:-translate-y-[1px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.02)',
              borderColor: theme?.subtle || 'rgba(255,255,255,0.08)',
              color: theme?.text,
            }}
          >
            <PlusCircle size={18} style={{ color: theme?.accent }} />
            <span className="font-semibold">Catat Pemasukan</span>
          </button>

          <button
            type="button"
            onClick={() => window.location.hash = '#/finance-pengeluaran'}
            className="group flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all duration-200 hover:-translate-y-[1px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.02)',
              borderColor: theme?.subtle || 'rgba(255,255,255,0.08)',
              color: theme?.text,
            }}
          >
            <MinusCircle size={18} style={{ color: 'rgb(248,113,113)' }} />
            <span className="font-semibold">Catat Pengeluaran</span>
          </button>
        </div>

        {/* Breakdown Saldo */}
        <div className="relative z-10 mt-5 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme?.accent, opacity: 0.8 }}>
              Breakdown Saldo
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: theme?.accent }}>
              <LineChart size={14} />
              <span className="opacity-80">7 hari</span>
            </div>
          </div>

          <ul className="space-y-2">
            {breakdown.map((b) => (
              <li key={b.label} className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium" style={{ color: theme?.text, opacity: 0.88 }}>
                  {b.label}
                </span>
                <span
                  className="text-sm font-bold"
                  style={{
                    color: theme?.accent || '#60a5fa',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                  }}
                >
                  {formatCompactRupiah(b.value)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SaldoKasContent;
