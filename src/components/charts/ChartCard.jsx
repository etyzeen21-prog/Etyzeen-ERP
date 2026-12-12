import React from 'react';
import { AlertTriangle, RefreshCw, Inbox } from 'lucide-react';
import LoadingSkeleton from '../LoadingSkeleton';

const ChartCard = ({ title, subtitle, actions, theme, loading, error, empty, onRetry, children, height = 320, ariaLabel }) => {
  return (
    <div className="p-5 rounded-xl shadow-lg" style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}` }}>
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-lg font-semibold" style={{ color: theme.text }}>{title}</h3>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: theme.accent }}>{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {loading ? (
        <LoadingSkeleton theme={theme} variant="chart" />
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center" style={{ height }}>
          <AlertTriangle size={22} style={{ color: theme.danger }} />
          <p className="text-sm" style={{ color: theme.textSecondary }}>{error}</p>
          <button onClick={onRetry} className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg text-white" style={{ backgroundColor: theme.accent, color: theme.accentForeground }}>
            <RefreshCw size={13} /> Coba lagi
          </button>
        </div>
      ) : empty ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center" style={{ height }}>
          <Inbox size={22} style={{ color: theme.textMuted }} />
          <p className="text-sm" style={{ color: theme.textSecondary }}>{empty}</p>
        </div>
      ) : (
        <div role="img" aria-label={ariaLabel || title} style={{ height }}>
          {children}
        </div>
      )}
    </div>
  );
};

export default ChartCard;