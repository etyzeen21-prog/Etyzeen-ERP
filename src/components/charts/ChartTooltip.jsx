import React from 'react';
import { formatRupiahIdr } from '../../utils/format';

const ChartTooltip = ({ active, payload, label, theme, chartTheme, showDelta = false }) => {
  if (!active || !payload || payload.length === 0) return null;
  const total = payload.reduce((s, p) => s + (Number(p.value) || 0), 0);
  return (
    <div
      className="p-3 rounded-lg shadow-lg text-sm min-w-[180px]"
      style={{ backgroundColor: chartTheme.tooltipBg, border: `1px solid ${chartTheme.tooltipBorder}`, color: chartTheme.text }}
    >
      {label !== undefined && (
        <div className="font-bold mb-2" style={{ color: chartTheme.text }}>{label}</div>
      )}
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5" style={{ color: chartTheme.textSecondary }}>
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: p.color || p.fill }} />
              {p.name}
            </span>
            <span className="font-semibold" style={{ color: p.color || p.fill }}>{formatRupiahIdr(p.value)}</span>
          </div>
        ))}
      </div>
      {showDelta && payload.length > 1 && (
        <div className="mt-2 pt-2 text-xs" style={{ borderTop: `1px solid ${chartTheme.tooltipBorder}`, color: chartTheme.textSecondary }}>
          Total: <span className="font-semibold" style={{ color: chartTheme.text }}>{formatRupiahIdr(total)}</span>
        </div>
      )}
    </div>
  );
};

export default ChartTooltip;