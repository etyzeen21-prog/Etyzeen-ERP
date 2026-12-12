import React, { useState } from 'react';
import { Settings, Unlink, RefreshCw, AlertTriangle, Link2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ConfirmDialog from './ConfirmDialog';
import { SYNC_DATA_TYPES } from '../../config/marketplaceProviders';
import { relativeTime } from '../../utils/relativeTime';

const MarketplaceCard = ({ provider, connection, theme, onConnect, onSync, onDisconnect, onReauth, onSettings }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const status = connection?.status || 'disconnected';
  const isConnected = status === 'connected';
  const brand = provider.brand;

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn?.();
    } finally {
      setBusy(false);
    }
  };

  const handleConnectClick = () => {
    if (status === 'needs_reauth') return run(() => onReauth?.(provider.id));
    return run(() => onConnect?.(provider.id));
  };

  const buttonStyle = {
    backgroundColor: brand.buttonBg,
    color: brand.buttonText,
    border: provider.id === 'tiktokshop' ? `2px solid transparent` : 'none',
    backgroundImage:
      provider.id === 'tiktokshop'
        ? `linear-gradient(${brand.buttonBg}, ${brand.buttonBg}) padding-box, ${brand.glow} border-box`
        : undefined,
    boxShadow: provider.id === 'tiktokshop' ? '0 0 12px rgba(37,244,238,0.35)' : undefined,
  };

  const hoverBg = brand.buttonHover;

  const tokenWarning =
    (status === 'needs_reauth' || connection?.tokenExpired) && isConnected !== false;

  return (
    <div
      className="rounded-xl shadow-lg p-5 flex flex-col gap-4 transition-transform duration-200 hover:-translate-y-0.5"
      style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: theme.background, border: `1px solid ${theme.special}` }}
          >
            <img src={`/logos/${provider.logo}`} alt={`Logo ${provider.name}`} className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-base" style={{ color: theme.text }}>{provider.name}</h3>
            <p className="text-xs mt-0.5" style={{ color: theme.accent }}>{provider.description}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {tokenWarning && (
        <div
          className="flex items-center justify-between gap-2 rounded-lg px-3 py-2"
          style={{ backgroundColor: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.4)' }}
        >
          <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: '#FBBF24' }}>
            <AlertTriangle size={14} /> Token akan/sudah kedaluwarsa
          </span>
          <button
            onClick={() => run(() => onReauth?.(provider.id))}
            className="text-xs font-bold px-2 py-1 rounded-md"
            style={{ backgroundColor: '#FBBF24', color: '#1F2937' }}
          >
            Otorisasi Ulang
          </button>
        </div>
      )}

      {isConnected ? (
        <>
          <div className="text-sm" style={{ color: theme.text }}>
            <div className="font-medium">{connection?.storeName || 'Toko Anda'}</div>
            <div className="text-xs mt-0.5" style={{ color: theme.accent }}>
              Sinkron terakhir: {relativeTime(connection?.lastSync)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SYNC_DATA_TYPES.map((dt) => {
              const checked = connection?.settings?.[dt.key] !== false;
              return (
                <label key={dt.key} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: theme.text }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onSettings?.(provider.id, { [dt.key]: e.target.checked })}
                    className="accent-current"
                    style={{ accentColor: brand.accent }}
                  />
                  {dt.label}
                </label>
              );
            })}
          </div>

          <div className="flex items-center gap-2 mt-auto">
            <button
              onClick={() => run(() => onSync?.(provider.id))}
              disabled={busy}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: brand.buttonBg }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = brand.buttonBg)}
            >
              <RefreshCw size={15} className={busy ? 'animate-spin' : ''} />
              Sinkronkan Sekarang
            </button>
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu pengaturan"
                className="p-2 rounded-lg border"
                style={{ borderColor: theme.special, color: theme.text }}
              >
                <Settings size={16} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-44 rounded-lg shadow-xl z-20 py-1 text-sm"
                  style={{ backgroundColor: theme.background, border: `1px solid ${theme.special}` }}
                >
                  <button
                    onClick={() => { setMenuOpen(false); onSettings?.(provider.id, null, true); }}
                    className="w-full text-left px-3 py-2 hover:opacity-80"
                    style={{ color: theme.text }}
                  >
                    Pengaturan
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); setConfirmOpen(true); }}
                    className="w-full text-left px-3 py-2 hover:opacity-80 text-red-400"
                  >
                    Putuskan Koneksi
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-auto">
          <button
            onClick={handleConnectClick}
            disabled={busy || status === 'connecting' || status === 'pending_approval'}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold disabled:opacity-60"
            style={buttonStyle}
            onMouseEnter={(e) => { if (!busy) e.currentTarget.style.backgroundColor = hoverBg; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = brand.buttonBg; }}
          >
            <Link2 size={16} className={status === 'connecting' ? 'animate-pulse' : ''} />
            {status === 'connecting'
              ? 'Menghubungkan...'
              : status === 'pending_approval'
              ? 'Menunggu Persetujuan API'
              : status === 'needs_reauth'
              ? 'Otorisasi Ulang'
              : 'Hubungkan'}
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        theme={theme}
        title={`Putuskan koneksi ${provider.name}?`}
        message="Pesanan dan stok tidak akan disinkronkan lagi dari platform ini. Data yang sudah masuk ke ERP tetap tersimpan. Anda dapat menghubungkan kembali kapan saja."
        confirmLabel="Putuskan Koneksi"
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => { setConfirmOpen(false); run(() => onDisconnect?.(provider.id)); }}
      />
    </div>
  );
};

export default MarketplaceCard;