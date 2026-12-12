const SETTINGS_KEY = 'erp.settings';
const AUDIT_KEY = 'erp.audit';

export const DEFAULT_SETTINGS = {
  business: {
    name: '',
    logo: '',
    address: '',
    npwp: '',
    phone: '',
    email: '',
    timezone: 'Asia/Jakarta',
  },
  appearance: {
    fontSize: 'medium',
    density: 'comfortable',
  },
  accounting: {
    currency: 'IDR',
    numberFormat: 'id-ID',
    dateFormat: 'dd/MM/yyyy',
    fiscalYearStart: '01-01',
    defaultRevenueAccount: '4101',
    defaultExpenseAccount: '5101',
    cogsMethod: 'average',
    periodLocked: false,
  },
  tax: {
    ppnRate: 11,
    pkpStatus: false,
    rounding: 'none',
  },
  numbering: {
    format: '{PREFIX}/{YYYY}/{MM}/{NNNN}',
    reset: 'monthly',
    nextInvoice: 1,
    preventDuplicate: true,
  },
  stock: {
    lowStockThreshold: 10,
    units: 'pcs',
    warehouses: [],
    allowNegative: false,
  },
  notifications: {
    events: { lowStock: true, dueReceivable: true, duePayable: true, syncFailed: true },
    channels: { inApp: true, email: false },
  },
};

const deepMerge = (base, override) => {
  const out = Array.isArray(base) ? [...base] : { ...base };
  Object.keys(override || {}).forEach((k) => {
    const v = override[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base && typeof base[k] === 'object') {
      out[k] = deepMerge(base[k], v);
    } else {
      out[k] = v;
    }
  });
  return out;
};

export const loadSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? deepMerge(DEFAULT_SETTINGS, JSON.parse(raw)) : structuredClone(DEFAULT_SETTINGS);
  } catch (e) {
    return structuredClone(DEFAULT_SETTINGS);
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (e) {
    return false;
  }
};

export const loadAudit = () => {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const addAudit = (entry) => {
  try {
    const list = loadAudit();
    list.unshift({
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: new Date().toISOString(),
      actor: 'Pengguna',
      ...entry,
    });
    localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 500)));
    return list;
  } catch (e) {
    return [];
  }
};

export const exportAuditCsv = () => {
  const list = loadAudit();
  const rows = [['Waktu', 'Aktuator', 'Aksi', 'Detail']];
  list.forEach((l) => rows.push([l.time, l.actor, l.action, l.detail]));
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
};

export const previewNextNumber = (numbering, date = new Date()) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const nnnn = String(numbering.nextInvoice || 1).padStart(4, '0');
  return (numbering.format || '')
    .replace('{PREFIX}', 'INV')
    .replace('{YYYY}', yyyy)
    .replace('{MM}', mm)
    .replace('{NNNN}', nnnn);
};