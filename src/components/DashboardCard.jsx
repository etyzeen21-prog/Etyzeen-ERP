import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const Sparkline = ({ data, color }) => {
  if (!data || data.length < 2) return null;
  const w = 96;
  const h = 28;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0">
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const DashboardCard = ({ title, value, icon: Icon, theme, onClick, valueColor, trend, spark, sparkColor }) => {
  const trendColor = trend > 0 ? theme.success : trend < 0 ? theme.danger : theme.textMuted;
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const hasTrend = typeof trend === 'number' && Number.isFinite(trend);
  const trendLabel = hasTrend ? `${trend > 0 ? '+' : ''}${trend.toFixed(1).replace('.', ',')}%` : '—';

  return (
    <div
      className="relative p-5 rounded-xl flex flex-col justify-between cursor-pointer transition-colors duration-200"
      style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}`, color: theme.text }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xs font-semibold tracking-wide uppercase" style={{ color: theme.accent }}>{title}</h3>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.surface }}>
          <Icon style={{ color: theme.text }} size={18} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <p className="text-2xl font-bold whitespace-nowrap overflow-hidden text-ellipsis" style={{ color: valueColor || theme.text }}>
          {value}
        </p>
        {spark && <Sparkline data={spark} color={sparkColor || theme.accent} />}
      </div>

      <div className="flex items-center gap-1.5 mt-2">
        <TrendIcon size={14} style={{ color: trendColor }} />
        <span className="text-xs font-medium" style={{ color: trendColor }}>
          {hasTrend ? `${trendLabel} dari periode lalu` : 'Belum ada pembanding'}
        </span>
      </div>
    </div>
  );
};

export default DashboardCard;