import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Home,
  Package,
  Users,
  Settings,
  Globe,
  DollarSign,
  Briefcase,
  ArrowUpRight,
  ArrowDownLeft,
  ClipboardList,
  Heart,
  X,
  ChevronDown,
  Building2,
  ShoppingBag,
  Layers,
  Search,
  Star,
  ChevronsLeft,
  ChevronsRight,
  ChevronsDownUp,
  Clock,
} from 'lucide-react';

const STORAGE = {
  collapsed: 'sidebar.collapsed',
  accordion: 'sidebar.accordion',
  openGroups: 'sidebar.openGroups',
  favorites: 'sidebar.favorites',
  recent: 'sidebar.recent',
};

const safeGet = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
};

const safeSet = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* storage tidak tersedia */
  }
};

const NAV_ORDER = [
  { type: 'item', page: 'dashboard', name: 'Dashboard', icon: Home },
  { type: 'item', page: 'inventory', name: 'Manajemen Stok', icon: Package, badge: 'lowStock' },
  {
    type: 'group',
    key: 'sales',
    title: 'Penjualan',
    icon: ShoppingBag,
    items: [
      { page: 'sales-ecommerce', name: 'E-commerce', icon: Globe },
      { page: 'sales-offline', name: 'Toko Fisik', icon: Building2 },
    ],
  },
  { type: 'item', page: 'production-planning', name: 'Produksi', icon: Package },
  {
    type: 'group',
    key: 'finance',
    title: 'Keuangan',
    icon: DollarSign,
    items: [
      { page: 'finance-dashboard', name: 'Dashboard Keuangan', icon: Home },
      { page: 'finance-pemasukan', name: 'Pemasukan', icon: ArrowUpRight },
      { page: 'finance-pengeluaran', name: 'Pengeluaran', icon: ArrowDownLeft },
      { page: 'finance-payables', name: 'Hutang Piutang', icon: ClipboardList },
      { page: 'finance-saldokas', name: 'Saldo Kas', icon: Briefcase },
    ],
  },
  {
    type: 'group',
    key: 'accounting',
    title: 'Akuntansi',
    icon: Layers,
    items: [
      { page: 'finance-journal-sales', name: 'Jurnal Penjualan', icon: ArrowUpRight },
      { page: 'finance-journal-purchases', name: 'Jurnal Pembelian', icon: ArrowDownLeft },
      { page: 'finance-journal-bank', name: 'Jurnal Bank', icon: Briefcase },
      { page: 'finance-journal-cash', name: 'Jurnal Kas', icon: Briefcase },
      { page: 'finance-journal-entries', name: 'Entri Jurnal', icon: ClipboardList },
      { page: 'finance-chart-of-accounts', name: 'Bagan Akun', icon: Layers },
      { page: 'finance-bank-reconciliation', name: 'Rekonsiliasi Bank', icon: ClipboardList },
      { page: 'finance-taxes', name: 'Pajak', icon: DollarSign },
      { page: 'finance-assets', name: 'Aset Tetap', icon: Package },
      { page: 'finance-budgeting', name: 'Anggaran', icon: Layers },
    ],
  },
  {
    type: 'group',
    key: 'reports',
    title: 'Laporan',
    icon: Layers,
    items: [
      { page: 'finance-report-balance-sheet', name: 'Neraca', icon: Layers },
      { page: 'finance-report-profit-loss', name: 'Laba Rugi', icon: Layers },
      { page: 'finance-report-cash-flow', name: 'Arus Kas', icon: Layers },
      { page: 'reports', name: 'Semua Laporan', icon: Layers },
    ],
  },
  { type: 'item', page: 'employees', name: 'Karyawan', icon: Users },
  { type: 'item', page: 'crm', name: 'CRM', icon: Heart },
  { type: 'item', page: 'integrations', name: 'Integrasi', icon: Globe },
];

const groupOfPage = (page) => {
  for (const node of NAV_ORDER) {
    if (node.type === 'group' && node.items.some((it) => it.page === page)) return node.key;
  }
  return null;
};

const Sidebar = ({ active, setActive, isSidebarOpen, setSidebarOpen, storeName, theme, storeLogo, lowStockItems = [] }) => {
  const [collapsed, setCollapsed] = useState(() => safeGet(STORAGE.collapsed, false));
  const [accordion, setAccordion] = useState(() => safeGet(STORAGE.accordion, false));
  const [openGroups, setOpenGroups] = useState(() => safeGet(STORAGE.openGroups, {}));
  const [favorites, setFavorites] = useState(() => safeGet(STORAGE.favorites, []));
  const [recent, setRecent] = useState(() => safeGet(STORAGE.recent, []));
  const [query, setQuery] = useState('');
  const [flyout, setFlyout] = useState(null);

  const navRef = useRef(null);
  const searchRef = useRef(null);
  const itemRefs = useRef({});

  const lowStockCount = Array.isArray(lowStockItems) ? lowStockItems.length : 0;

  useEffect(() => safeSet(STORAGE.collapsed, collapsed), [collapsed]);
  useEffect(() => safeSet(STORAGE.accordion, accordion), [accordion]);
  useEffect(() => safeSet(STORAGE.openGroups, openGroups), [openGroups]);
  useEffect(() => safeSet(STORAGE.favorites, favorites), [favorites]);
  useEffect(() => safeSet(STORAGE.recent, recent), [recent]);

  const navigate = useCallback((page) => {
    setActive(page);
    setQuery('');
    setFlyout(null);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [setActive, setSidebarOpen]);

  // Buka grup yang berisi item aktif (tanpa menutup grup lain) + scroll ke item aktif
  useEffect(() => {
    const g = groupOfPage(active);
    // Sinkronisasi opsi akordeon dari Pengaturan (disimpan di localStorage)
    setAccordion(safeGet(STORAGE.accordion, false));
    if (g) {
      setOpenGroups((prev) => (prev[g] ? prev : { ...prev, [g]: true }));
    }
    setRecent((prev) => {
      const next = [active, ...prev.filter((p) => p !== active)].slice(0, 5);
      return next;
    });
    const el = itemRefs.current[active];
    if (el && navRef.current) {
      const nav = navRef.current;
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (top < nav.scrollTop || bottom > nav.scrollTop + nav.clientHeight) {
        el.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [active]);

  // Shortcut Ctrl+K / "/" untuk fokus pencarian
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA';
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Kunci scroll body saat drawer mobile terbuka
  useEffect(() => {
    if (isSidebarOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return undefined;
  }, [isSidebarOpen]);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => {
      const willOpen = !prev[key];
      if (willOpen && accordion) {
        const next = {};
        Object.keys(prev).forEach((k) => {
          next[k] = false;
        });
        next[key] = true;
        return next;
      }
      return { ...prev, [key]: willOpen };
    });
  };

  const collapseAll = () => {
    const next = {};
    NAV_ORDER.forEach((n) => {
      if (n.type === 'group') next[n.key] = false;
    });
    setOpenGroups(next);
  };

  const toggleFavorite = (page) => {
    setFavorites((prev) => (prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]));
  };

  const isActivePage = (page) => active === page;

  const flatIndex = useMemo(() => {
    const map = {};
    NAV_ORDER.forEach((node) => {
      if (node.type === 'item') map[node.page] = { name: node.name, parent: null, icon: node.icon };
      else node.items.forEach((it) => { map[it.page] = { name: it.name, parent: node.title, icon: it.icon }; });
    });
    return map;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return Object.entries(flatIndex)
      .filter(([, v]) => v.name.toLowerCase().includes(q) || (v.parent || '').toLowerCase().includes(q))
      .map(([page, v]) => ({ page, ...v }));
  }, [query, flatIndex]);

  const onSearchKeyDown = (e) => {
    if (e.key === 'Enter' && results.length > 0) {
      navigate(results[0].page);
    } else if (e.key === 'Escape') {
      setQuery('');
      searchRef.current?.blur();
    }
  };

  // Navigasi keyboard antar item
  const onNavKeyDown = (e) => {
    const focusables = Array.from(navRef.current?.querySelectorAll('a, button') || []).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const idx = focusables.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusables[Math.min(idx + 1, focusables.length - 1)]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusables[Math.max(idx - 1, 0)]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusables[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      focusables[focusables.length - 1]?.focus();
    } else if (e.key === 'ArrowRight') {
      const g = document.activeElement?.getAttribute('data-group');
      if (g) {
        e.preventDefault();
        setOpenGroups((prev) => ({ ...prev, [g]: true }));
      }
    } else if (e.key === 'ArrowLeft') {
      const g = document.activeElement?.getAttribute('data-group');
      if (g) {
        e.preventDefault();
        setOpenGroups((prev) => ({ ...prev, [g]: false }));
      }
    }
  };

  const renderBadge = (node) => {
    if (node.badge === 'lowStock' && lowStockCount > 0) {
      return (
        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: '#DC2626', color: '#fff' }}>
          {lowStockCount}
        </span>
      );
    }
    return null;
  };

  const itemContent = (page, name, Icon, opts = {}) => {
    const activePage = isActivePage(page);
    const isFav = favorites.includes(page);
    return (
      <a
        ref={(el) => { itemRefs.current[page] = el; }}
        href="#"
        aria-current={activePage ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); navigate(page); }}
        className="group/item relative flex items-center gap-2.5 w-full p-2.5 rounded-lg transition-colors duration-150 outline-none focus-visible:ring-2"
        style={{
          backgroundColor: activePage ? theme.secondary : 'transparent',
          color: activePage ? theme.text : theme.accent,
          minHeight: 40,
        }}
      >
        {activePage && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full" style={{ backgroundColor: theme.accent }} />}
        <Icon className="shrink-0" size={18} />
        {!collapsed && <span className="font-medium text-sm truncate">{name}</span>}
        {!collapsed && renderBadge(opts)}
        {!collapsed && (
          <button
            type="button"
            aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(page); }}
            className="ml-auto opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100 transition-opacity"
            style={{ color: isFav ? '#FBBF24' : theme.accent }}
          >
            <Star size={14} fill={isFav ? '#FBBF24' : 'none'} />
          </button>
        )}
      </a>
    );
  };

  const groupButton = (node) => {
    const anyActive = node.items.some((it) => isActivePage(it.page));
    const open = !!openGroups[node.key] || anyActive;
    return (
      <button
        type="button"
        data-group={node.key}
        aria-expanded={open}
        onClick={() => toggleGroup(node.key)}
        onMouseEnter={(e) => {
          if (collapsed) {
            const rect = e.currentTarget.getBoundingClientRect();
            setFlyout({ top: rect.top, items: node.items });
          }
        }}
        onMouseLeave={() => { if (collapsed) setFlyout(null); }}
        className="flex items-center gap-2.5 w-full p-2.5 rounded-lg transition-colors duration-150 justify-between outline-none focus-visible:ring-2"
        style={{
          backgroundColor: open ? theme.secondary : 'transparent',
          color: open || anyActive ? theme.text : theme.accent,
          minHeight: 40,
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <node.icon className="shrink-0" size={18} />
          {!collapsed && <span className="font-medium text-sm truncate">{node.title}</span>}
        </div>
        {!collapsed && (
          <ChevronDown size={14} className={`transform transition-transform duration-200 shrink-0 ${open ? 'rotate-180' : ''}`} />
        )}
      </button>
    );
  };

  const groupChildren = (node) => (
    <div
      className="grid transition-[grid-template-rows] duration-300 ease-in-out"
      style={{ gridTemplateRows: (openGroups[node.key] || node.items.some((it) => isActivePage(it.page))) ? '1fr' : '0fr' }}
    >
      <div className="overflow-hidden">
        <ul className="mt-1 space-y-1 ml-3">
          {node.items.map((it) => (
            <li key={it.page}>{itemContent(it.page, it.name, it.icon)}</li>
          ))}
        </ul>
      </div>
    </div>
  );

  const renderNode = (node) => {
    if (node.type === 'item') {
      return <li key={node.page} className="mb-1.5">{itemContent(node.page, node.name, node.icon, node)}</li>;
    }
    return (
      <li key={node.key} className="mb-1.5">
        {groupButton(node)}
        {!collapsed && groupChildren(node)}
      </li>
    );
  };

  const highlight = (text) => {
    const q = query.trim();
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return text;
    return (
      <>
        {text.slice(0, i)}
        <mark style={{ backgroundColor: 'transparent', color: theme.accent, fontWeight: 700 }}>{text.slice(i, i + q.length)}</mark>
        {text.slice(i + q.length)}
      </>
    );
  };

  return (
    <>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:sticky md:top-0 md:translate-x-0 md:flex-shrink-0 transition-[transform,width] duration-300 ease-in-out flex flex-col`}
        style={{
          backgroundColor: theme.background,
          width: collapsed ? 76 : 256,
          height: '100dvh',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
        aria-label="Navigasi utama"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-4 pt-4 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <img src={storeLogo} alt="Logo Toko" className="w-9 h-9 rounded-full object-cover shrink-0" />
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1">
                  <h1 className="text-xl font-bold truncate" style={{ color: theme.text }}>Etyzeen</h1>
                  <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{ backgroundColor: theme.secondary, color: theme.accent }}>ERP</span>
                  <span className="font-bold text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: theme.accent, color: theme.accentForeground }}>PRO</span>
                </div>
                <span className="text-[10px] font-light tracking-wider" style={{ color: theme.accent, opacity: 0.8 }}>v1.0.31</span>
              </div>
            )}
          </div>
          <button
            className="md:hidden p-1.5 rounded-lg"
            style={{ color: theme.accent, backgroundColor: theme.secondary }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Pencarian + aksi */}
        {!collapsed && (
          <div className="px-3 mb-2 flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2" size={15} style={{ color: theme.accent }} />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder="Cari menu... (Ctrl+K)"
                aria-label="Cari menu"
                className="w-full pl-8 pr-8 py-2 rounded-lg border text-sm outline-none focus-visible:ring-2"
                style={{ backgroundColor: theme.secondary, borderColor: theme.special, color: theme.text }}
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                  style={{ color: theme.accent }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <button
                onClick={collapseAll}
                className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md hover:opacity-80"
                style={{ color: theme.accent }}
              >
                <ChevronsDownUp size={13} /> Ciutkan semua grup
              </button>
              <button
                onClick={() => setCollapsed(true)}
                className="p-1 rounded-md hover:opacity-80"
                style={{ color: theme.accent }}
                aria-label="Ringkas sidebar"
              >
                <ChevronsLeft size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Daftar menu (satu-satunya area scroll) */}
        <nav
          ref={navRef}
          onKeyDown={onNavKeyDown}
          className="flex-1 overflow-y-auto sidebar-scroll px-3 outline-none"
          style={{ minHeight: 0 }}
        >
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="w-full p-2 mb-2 rounded-lg hover:opacity-80"
              style={{ color: theme.accent }}
              aria-label="Perluas sidebar"
            >
              <ChevronsRight size={18} className="mx-auto" />
            </button>
          )}

          {query ? (
            results.length === 0 ? (
              <div className="text-xs px-2 py-4" style={{ color: theme.accent }}>Tidak ada hasil untuk "{query}".</div>
            ) : (
              <ul className="space-y-1">
                {results.map((r) => (
                  <li key={r.page}>
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); navigate(r.page); }}
                      className="flex flex-col px-2 py-2 rounded-lg hover:opacity-90 outline-none focus-visible:ring-2"
                      style={{ color: theme.text, minHeight: 40 }}
                    >
                      <span className="text-sm font-medium">{highlight(r.name)}</span>
                      {r.parent && <span className="text-[10px]" style={{ color: theme.accent }}>{r.parent}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <>
              {!collapsed && favorites.length > 0 && (
                <div className="mb-2">
                  <div className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: theme.accent }}>
                    <Star size={11} /> Favorit
                  </div>
                  <ul className="space-y-1">
                    {favorites.map((page) => {
                      const meta = flatIndex[page];
                      if (!meta) return null;
                      return <li key={`fav-${page}`}>{itemContent(page, meta.name, meta.icon)}</li>;
                    })}
                  </ul>
                </div>
              )}

              <ul className="space-y-1">
                {NAV_ORDER.map(renderNode)}
              </ul>

              {!collapsed && recent.length > 0 && (
                <div className="mt-3">
                  <div className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: theme.accent }}>
                    <Clock size={11} /> Terakhir dibuka
                  </div>
                  <ul className="space-y-1">
                    {recent.filter((p) => p !== active).slice(0, 4).map((page) => {
                      const meta = flatIndex[page];
                      if (!meta) return null;
                      return <li key={`recent-${page}`}>{itemContent(page, meta.name, meta.icon)}</li>;
                    })}
                  </ul>
                </div>
              )}
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="mt-auto pt-3 px-3 border-t flex-shrink-0" style={{ borderColor: theme.special }}>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); navigate('settings'); }}
            aria-current={isActivePage('settings') ? 'page' : undefined}
            className="flex items-center gap-2 w-full p-2.5 rounded-lg transition-colors duration-150 mb-2 outline-none focus-visible:ring-2"
            style={{
              backgroundColor: isActivePage('settings') ? theme.secondary : 'transparent',
              color: isActivePage('settings') ? theme.text : theme.accent,
              minHeight: 40,
            }}
          >
            <Settings className="shrink-0" size={18} />
            {!collapsed && <span className="font-medium text-sm">Pengaturan</span>}
          </a>

          <div className="flex items-center gap-2 w-full p-2.5 rounded-lg" style={{ color: theme.accent }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: theme.special }}>
              <span className="font-semibold text-[10px]" style={{ color: theme.text }}>U</span>
            </div>
            {!collapsed && <span className="text-sm font-medium truncate">{storeName}</span>}
          </div>
        </div>
      </aside>

      {/* Flyout saat collapsed */}
      {collapsed && flyout && (
        <div
          className="fixed z-[55] rounded-lg shadow-xl py-1 text-sm"
          style={{ left: 76, top: flyout.top, backgroundColor: theme.secondary, border: `1px solid ${theme.special}`, minWidth: 180 }}
          onMouseEnter={() => setFlyout((f) => f)}
          onMouseLeave={() => setFlyout(null)}
        >
          {flyout.items.map((it) => (
            <a
              key={it.page}
              href="#"
              onClick={(e) => { e.preventDefault(); navigate(it.page); }}
              className="block px-3 py-2 hover:opacity-80"
              style={{ color: isActivePage(it.page) ? theme.text : theme.accent }}
            >
              {it.name}
            </a>
          ))}
        </div>
      )}
    </>
  );
};

export default Sidebar;