import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';

const Sidebar = ({ active, setActive, isSidebarOpen, setSidebarOpen, storeName, theme, storeLogo }) => {
  const [financeGroupOpen, setFinanceGroupOpen] = useState(true);
  const [accountingGroupOpen, setAccountingGroupOpen] = useState(false);
  const [reportGroupOpen, setReportGroupOpen] = useState(false);

  useEffect(() => {
    if (String(active || '').startsWith('finance-')) {
      setFinanceGroupOpen(true);
    }
    if (
      String(active || '').startsWith('finance-journal-') ||
      String(active || '').startsWith('finance-chart-of-accounts') ||
      String(active || '').startsWith('finance-bank-reconciliation') ||
      String(active || '').startsWith('finance-taxes') ||
      String(active || '').startsWith('finance-assets') ||
      String(active || '').startsWith('finance-budgeting')
    ) {
      setAccountingGroupOpen(true);
    }
    if (
      String(active || '').startsWith('finance-report-') ||
      String(active || '') === 'reports'
    ) {
      setReportGroupOpen(true);
    }
  }, [active]);

  const navigate = (page) => {
    const scrollPosition = window.scrollY;
    setActive(page);
    if (window.innerWidth < 768) setSidebarOpen(false);
    setTimeout(() => window.scrollTo(0, scrollPosition), 0);
  };

  const MenuItem = ({ name, icon: Icon, page }) => (
    <li className="mb-2">
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          navigate(page);
        }}
        className="flex items-center p-3 rounded-lg transition-colors duration-200"
        style={{
          backgroundColor: active === page ? theme.secondary : 'transparent',
          color: active === page ? theme.text : theme.accent,
        }}
      >
        <Icon className="mr-3" size={20} />
        <span className="font-medium">{name}</span>
      </a>
    </li>
  );

  const CollapsibleGroup = ({ title, icon: Icon, isOpen, setIsOpen, items }) => (
    <li className="mb-2">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center w-full p-3 rounded-lg transition-colors duration-200 justify-between"
        style={{
          backgroundColor: isOpen ? theme.secondary : 'transparent',
          color: isOpen ? theme.text : theme.accent,
        }}
      >
        <div className="flex items-center">
          {Icon ? <Icon className="mr-3" size={20} /> : null}
          <span className="font-medium">{title}</span>
        </div>
        <ChevronDown
          size={16}
          className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: isOpen ? theme.text : theme.accent }}
        />
      </button>

      <div
        className="overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out"
        style={{ maxHeight: isOpen ? 600 : 0, opacity: isOpen ? 1 : 0 }}
      >
        <ul className="mt-2">
          {items.map((it) => (
            <li key={it.page} className="mb-2 ml-4">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(it.page);
                }}
                className="flex items-center p-3 rounded-lg transition-colors duration-200"
                style={{
                  backgroundColor: active === it.page ? theme.secondary : 'transparent',
                  color: active === it.page ? theme.text : theme.accent,
                }}
              >
                <it.icon className="mr-3" size={20} />
                <span className="font-medium">{it.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );

  const keuanganItems = [
    { name: 'Dashboard Keuangan', icon: Home, page: 'finance-dashboard' },
    { name: 'Pemasukan', icon: ArrowUpRight, page: 'finance-pemasukan' },
    { name: 'Pengeluaran', icon: ArrowDownLeft, page: 'finance-pengeluaran' },
    { name: 'Hutang Piutang', icon: ClipboardList, page: 'finance-payables' },
    { name: 'Saldo Kas', icon: Briefcase, page: 'finance-saldokas' },
  ];

  const akuntansiItems = [
    { name: 'Jurnal Penjualan', icon: ArrowUpRight, page: 'finance-journal-sales' },
    { name: 'Jurnal Pembelian', icon: ArrowDownLeft, page: 'finance-journal-purchases' },
    { name: 'Jurnal Bank', icon: Briefcase, page: 'finance-journal-bank' },
    { name: 'Jurnal Kas', icon: Briefcase, page: 'finance-journal-cash' },
    { name: 'Entri Jurnal', icon: ClipboardList, page: 'finance-journal-entries' },
    { name: 'Bagan Akun', icon: Layers, page: 'finance-chart-of-accounts' },
    { name: 'Rekonsiliasi Bank', icon: ClipboardList, page: 'finance-bank-reconciliation' },
    { name: 'Pajak', icon: DollarSign, page: 'finance-taxes' },
    { name: 'Aset Tetap', icon: Package, page: 'finance-assets' },
    { name: 'Anggaran', icon: Layers, page: 'finance-budgeting' },
  ];

  const laporanItems = [
    { name: 'Neraca', icon: Layers, page: 'finance-report-balance-sheet' },
    { name: 'Laba Rugi', icon: Layers, page: 'finance-report-profit-loss' },
    { name: 'Arus Kas', icon: Layers, page: 'finance-report-cash-flow' },
    { name: 'Laporan', icon: Layers, page: 'reports' },
  ];

  const dropdownSalesItems = [
    { name: 'E-commerce', icon: Globe, page: 'sales-ecommerce' },
    { name: 'Toko Fisik', icon: Building2, page: 'sales-offline' },
  ];

  const [salesGroupOpen, setSalesGroupOpen] = useState(false);
  useEffect(() => {
    if (String(active || '').startsWith('sales-')) setSalesGroupOpen(true);
    else setSalesGroupOpen(false);
  }, [active]);

  return (
    <>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <div
        className={`fixed inset-y-0 left-0 transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 transition-transform duration-300 ease-in-out w-64 p-6 flex flex-col z-50 max-h-screen`}
        style={{ backgroundColor: theme.background }}
      >
        <div className="flex items-center justify-between mb-10 flex-shrink-0">
          <div className="flex items-center">
            <img src={storeLogo} alt="Logo Toko" className="w-10 h-10 rounded-full mr-3" />
            <div className="flex flex-col">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold" style={{ color: theme.text }}>Etyzeen</h1>
                <span className="text-sm font-semibold ml-1" style={{ color: theme.accent }}>
                  ERP
                  <span className="bg-blue-500 text-white font-bold text-xs px-2 py-0.5 rounded-full ml-2">PRO</span>
                </span>
              </div>
              <span className="text-xs font-light" style={{ color: theme.accent }}>v1.0.31</span>
            </div>
          </div>
          <button
            className="md:hidden p-2 rounded-lg"
            style={{ color: theme.accent, backgroundColor: theme.secondary }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll">
          <ul>
            <MenuItem name="Dashboard" icon={Home} page="dashboard" />
            <MenuItem name="Manajemen Stok" icon={Package} page="inventory" />

            <CollapsibleGroup
              title="Penjualan"
              icon={ShoppingBag}
              isOpen={salesGroupOpen}
              setIsOpen={setSalesGroupOpen}
              items={dropdownSalesItems}
            />

            <MenuItem name="Produksi" icon={Package} page="production-planning" />

            <CollapsibleGroup
              title="Keuangan"
              icon={DollarSign}
              isOpen={financeGroupOpen}
              setIsOpen={setFinanceGroupOpen}
              items={keuanganItems}
            />

            <CollapsibleGroup
              title="Akuntansi"
              icon={Layers}
              isOpen={accountingGroupOpen}
              setIsOpen={setAccountingGroupOpen}
              items={akuntansiItems}
            />

            <CollapsibleGroup
              title="Laporan"
              icon={Layers}
              isOpen={reportGroupOpen}
              setIsOpen={setReportGroupOpen}
              items={laporanItems}
            />

            <MenuItem name="Karyawan" icon={Users} page="employees" />
            <MenuItem name="CRM" icon={Heart} page="crm" />
            <MenuItem name="Integrasi" icon={Globe} page="integrations" />
          </ul>
        </nav>

        <div className="mt-auto pt-6 border-t flex-shrink-0" style={{ borderColor: theme.special }}>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate('settings');
            }}
            className="flex items-center p-3 rounded-lg transition-colors duration-200 mb-2"
            style={{
              backgroundColor: active === 'settings' ? theme.secondary : 'transparent',
              color: active === 'settings' ? theme.text : theme.accent,
            }}
          >
            <Settings className="mr-3" size={20} />
            <span className="font-medium">Pengaturan</span>
          </a>

          <div className="flex items-center p-3 rounded-lg transition-colors duration-200" style={{ color: theme.accent }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center mr-3" style={{ backgroundColor: theme.special }}>
              <span className="font-semibold" style={{ color: theme.text }}>U</span>
            </div>
            <span>{storeName}</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
