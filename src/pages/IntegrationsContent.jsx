import React, { useState, useEffect, useCallback } from 'react';
import { Globe, RefreshCw, AlertTriangle, Landmark } from 'lucide-react';
import MarketplaceCard from '../components/integrations/MarketplaceCard';
import SyncLogPanel from '../components/integrations/SyncLogPanel';
import ComingSoonCard from '../components/integrations/ComingSoonCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  MARKETPLACE_PROVIDERS,
  MARKETPLACE_ORDER,
  COMING_SOON_PLATFORMS,
} from '../config/marketplaceProviders';
import { buildMockConnections, buildMockLogs } from '../data/integrationMock';
import { integrationsApi } from '../utils/integrationsApi';

const IntegrationsContent = ({ theme }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connections, setConnections] = useState({});
  const [logs, setLogs] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [connRes, logRes] = await Promise.all([
        integrationsApi.getConnections(),
        integrationsApi.getSyncLogs(),
      ]);
      setConnections(connRes.data?.connections || {});
      setLogs(logRes.data?.logs || []);
    } catch (e) {
      // Fallback ke data mock (backend belum berjalan / mode demo)
      setConnections(buildMockConnections());
      setLogs(buildMockLogs());
      setError('Menampilkan data demo. Hubungkan server untuk data nyata.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConnect = async (platform) => {
    setConnections((prev) => ({
      ...prev,
      [platform]: { ...(prev[platform] || {}), status: 'connecting' },
    }));
    try {
      await integrationsApi.startOAuth(platform);
    } catch (e) {
      // mode demo: set status pending approval
    } finally {
      setConnections((prev) => ({
        ...prev,
        [platform]: {
          ...(prev[platform] || {}),
          status: 'pending_approval',
          storeName: prev[platform]?.storeName || null,
          lastSync: prev[platform]?.lastSync || null,
          settings: prev[platform]?.settings || { orders: true, stock: true, prices: true, payouts: false },
        },
      }));
    }
  };

  const handleSync = async (platform) => {
    try {
      await integrationsApi.syncNow(platform);
    } catch (e) {
      // demo: log lokal
    } finally {
      setConnections((prev) => ({
        ...prev,
        [platform]: { ...(prev[platform] || {}), lastSync: new Date().toISOString() },
      }));
      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          time: new Date().toISOString(),
          platform,
          type: 'orders',
          result: 'success',
          message: 'Sinkronisasi manual selesai (demo).',
        },
        ...prev,
      ]);
    }
  };

  const handleDisconnect = async (platform) => {
    try {
      await integrationsApi.disconnect(platform);
    } catch (e) {
      // ignore
    } finally {
      setConnections((prev) => ({
        ...prev,
        [platform]: {
          ...(prev[platform] || {}),
          status: 'disconnected',
          storeName: null,
          lastSync: null,
          tokenExpired: false,
        },
      }));
    }
  };

  const handleReauth = async (platform) => {
    await handleConnect(platform);
  };

  const handleSettings = async (platform, patch, openModal) => {
    if (openModal) {
      // Panel pengaturan lanjutan dapat ditambahkan di sini.
      return;
    }
    if (!patch) return;
    setConnections((prev) => ({
      ...prev,
      [platform]: {
        ...(prev[platform] || {}),
        settings: { ...(prev[platform]?.settings || {}), ...patch },
      },
    }));
    try {
      await integrationsApi.updateSettings(platform, patch);
    } catch (e) {
      // ignore in demo
    }
  };

  const handleRetryLog = (log) => {
    handleSync(log.platform);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: theme.text }}>
          <Globe size={22} style={{ color: theme.accent }} /> Integrasi
        </h2>
        <p className="text-sm mt-1" style={{ color: theme.accent }}>
          Hubungkan marketplace dan pembayaran agar pesanan, stok, serta pembayaran tersinkron otomatis ke ERP Anda.
        </p>
      </div>

      {error && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg px-4 py-3"
          style={{ backgroundColor: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.4)' }}
        >
          <span className="flex items-center gap-2 text-sm font-medium" style={{ color: '#FBBF24' }}>
            <AlertTriangle size={16} /> {error}
          </span>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-md"
            style={{ backgroundColor: '#FBBF24', color: '#1F2937' }}
          >
            <RefreshCw size={13} /> Coba lagi
          </button>
        </div>
      )}

      <section>
        <h3 className="text-lg font-semibold mb-3" style={{ color: theme.text }}>Marketplace</h3>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <LoadingSkeleton key={i} theme={theme} variant="card" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MARKETPLACE_ORDER.map((id) => (
              <MarketplaceCard
                key={id}
                provider={MARKETPLACE_PROVIDERS[id]}
                connection={connections[id]}
                theme={theme}
                onConnect={handleConnect}
                onSync={handleSync}
                onDisconnect={handleDisconnect}
                onReauth={handleReauth}
                onSettings={handleSettings}
              />
            ))}
          </div>
        )}
      </section>

      {loading ? (
        <LoadingSkeleton theme={theme} variant="table" />
      ) : (
        <SyncLogPanel logs={logs} theme={theme} onRetry={handleRetryLog} />
      )}

      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: theme.text }}>
          <Landmark size={18} style={{ color: theme.accent }} /> Bank &amp; Pembayaran
        </h3>
        <div
          className="rounded-xl p-6 text-center"
          style={{ backgroundColor: theme.secondary, border: `1px dashed ${theme.special}` }}
        >
          <p className="font-semibold" style={{ color: theme.text }}>Segera hadir</p>
          <p className="text-sm mt-1" style={{ color: theme.accent }}>
            Integrasi rekening bank dan payment gateway (mis. Midtrans, Xendit) akan tersedia segera.
          </p>
        </div>
      </section>

      <ComingSoonCard platforms={COMING_SOON_PLATFORMS} theme={theme} />
    </div>
  );
};

export default IntegrationsContent;