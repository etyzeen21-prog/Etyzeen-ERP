import React from 'react';
import { Unlink, Loader2, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { CONNECTION_STATUS } from '../../config/marketplaceProviders';

const ICONS = {
  unlink: Unlink,
  loader: Loader2,
  check: CheckCircle2,
  alert: AlertTriangle,
  x: XCircle,
  clock: Clock,
};

const StatusBadge = ({ status = 'disconnected' }) => {
  const meta = CONNECTION_STATUS[status] || CONNECTION_STATUS.disconnected;
  const Icon = ICONS[meta.icon] || Unlink;
  const spin = meta.icon === 'loader' ? 'animate-spin' : '';
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ backgroundColor: meta.bg, color: meta.color }}
      role="status"
      aria-label={`Status: ${meta.label}`}
    >
      <Icon size={14} className={spin} aria-hidden="true" />
      {meta.label}
    </span>
  );
};

export default StatusBadge;