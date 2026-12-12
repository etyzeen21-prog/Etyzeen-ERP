import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, XCircle, RefreshCw, Filter } from 'lucide-react';
import { formatDateTime } from '../../utils/relativeTime';

const RESULT_META = {
  success: { label: 'Sukses', color: '#34D399', Icon: CheckCircle2 },
  partial: { label: 'Sebagian', color: '#FBBF24', Icon: AlertCircle },
  failed: { label: 'Gagal', color: '#F87171', Icon: XCircle },
};

const SyncLogPanel = ({ logs = [], theme, onRetry }) => {
  const [platform, setPlatform] = useState('all');
  const [result, setResult] = useState('all');

  const platforms = useMemo(() => {
    const set = new Set(logs.map((l) => l.platform));
    return ['all', ...Array.from(set)];
  }, [logs]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const mp = platform === 'all' || l.platform === platform;
      const mr = result === 'all' || l.result === result;
      return mp && mr;
    });
  }, [logs, platform, result]);

  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}` }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-bold" style={{ color: theme.text }}>Log Sinkronisasi</h3>
        <div className="flex items-center gap-2">
          <Filter size={15} style={{ color: theme.accent }} />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="text-sm px-2 py-1 rounded-md border"
            style={{ backgroundColor: theme.background, color: theme.text, borderColor: theme.special }}
            aria-label="Filter platform"
          >
            {platforms.map((p) => (
              <option key={p} value={p}>{p === 'all' ? 'Semua Platform' : p}</option>
            ))}
          </select>
          <select
            value={result}
            onChange={(e) => setResult(e.target.value)}
            className="text-sm px-2 py-1 rounded-md border"
            style={{ backgroundColor: theme.background, color: theme.text, borderColor: theme.special }}
            aria-label="Filter hasil"
          >
            <option value="all">Semua Hasil</option>
            <option value="success">Sukses</option>
            <option value="partial">Sebagian</option>
            <option value="failed">Gagal</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-sm" style={{ color: theme.accent }}>
          Belum ada log sinkronisasi.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr style={{ color: theme.accent }}>
                <th className="py-2 px-3 font-semibold">Waktu</th>
                <th className="py-2 px-3 font-semibold">Platform</th>
                <th className="py-2 px-3 font-semibold">Jenis</th>
                <th className="py-2 px-3 font-semibold">Hasil</th>
                <th className="py-2 px-3 font-semibold">Pesan</th>
                <th className="py-2 px-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => {
                const meta = RESULT_META[log.result] || RESULT_META.failed;
                return (
                  <tr key={log.id} style={{ borderTop: `1px solid ${theme.special}` }}>
                    <td className="py-2 px-3 whitespace-nowrap" style={{ color: theme.text }}>{formatDateTime(log.time)}</td>
                    <td className="py-2 px-3 capitalize" style={{ color: theme.text }}>{log.platform}</td>
                    <td className="py-2 px-3 capitalize" style={{ color: theme.text }}>{log.type}</td>
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center gap-1 font-medium" style={{ color: meta.color }}>
                        <meta.Icon size={14} /> {meta.label}
                      </span>
                    </td>
                    <td className="py-2 px-3" style={{ color: theme.accent }}>{log.message}</td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => onRetry?.(log)}
                        className="inline-flex items-center gap-1 text-xs font-medium hover:opacity-80"
                        style={{ color: theme.accent }}
                      >
                        <RefreshCw size={13} /> Coba lagi
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SyncLogPanel;