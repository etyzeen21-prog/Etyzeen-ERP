import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Building2,
  Palette,
  Wallet,
  Receipt,
  Hash,
  Boxes,
  Bell,
  Users,
  Shield,
  ScrollText,
  Database,
  Save,
  AlertTriangle,
} from 'lucide-react';
import { THEME_MODES } from '../utils/helpers';
import {
  loadSettings,
  saveSettings,
  addAudit,
  loadAudit,
  exportAuditCsv,
  previewNextNumber,
} from '../utils/settingsStore';
import { adminApi } from '../utils/adminApi';
import ConfirmDialog from '../components/integrations/ConfirmDialog';

const CATEGORIES = [
  { key: 'business', label: 'Profil Bisnis', icon: Building2 },
  { key: 'appearance', label: 'Tampilan', icon: Palette },
  { key: 'accounting', label: 'Keuangan & Akuntansi', icon: Wallet },
  { key: 'tax', label: 'Pajak', icon: Receipt },
  { key: 'numbering', label: 'Penomoran Dokumen', icon: Hash },
  { key: 'stock', label: 'Stok', icon: Boxes },
  { key: 'notifications', label: 'Notifikasi', icon: Bell },
  { key: 'users', label: 'Pengguna & Hak Akses', icon: Users },
  { key: 'security', label: 'Keamanan', icon: Shield },
  { key: 'audit', label: 'Audit Trail', icon: ScrollText },
  { key: 'data', label: 'Data & Cadangan', icon: Database },
];

const clone = (v) => JSON.parse(JSON.stringify(v));

const Field = ({ label, hint, children }) => (
  <div className="mb-3">
    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</label>
    {children}
    {hint && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{hint}</p>}
  </div>
);

const inputStyle = {
  backgroundColor: 'var(--surface)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const Toggle = ({ checked, onChange, label, hint }) => (
  <div className="flex items-center justify-between gap-3 py-2">
    <div>
      <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</div>
      {hint && <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{hint}</div>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-12 h-6 rounded-full relative shrink-0 transition-colors"
      style={{ backgroundColor: checked ? 'var(--accent)' : 'var(--border)' }}
    >
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform" style={{ left: 2, transform: checked ? 'translateX(20px)' : 'translateX(0)' }} />
    </button>
  </div>
);

const SettingsContent = ({ theme, setTheme, setStoreLogo }) => {
  const [saved, setSaved] = useState(() => loadSettings());
  const [draft, setDraft] = useState(() => clone(loadSettings()));
  const [active, setActive] = useState('business');
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState('');

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const themeMode = localStorage.getItem('themeMode') || 'light';

  const update = useCallback((path, value) => {
    setDraft((prev) => {
      const next = clone(prev);
      const parts = path.split('.');
      let cur = next;
      for (let i = 0; i < parts.length - 1; i += 1) cur = cur[parts[i]];
      cur[parts[parts.length - 1]] = value;
      return next;
    });
  }, []);

  const applyAppearance = (appearance) => {
    const sizeMap = { small: '13px', medium: '14px', large: '16px' };
    document.documentElement.style.fontSize = sizeMap[appearance.fontSize] || '14px';
    document.documentElement.setAttribute('data-density', appearance.density || 'comfortable');
  };

  const commit = (categoryLabel) => {
    saveSettings(draft);
    setSaved(clone(draft));
    applyAppearance(draft.appearance);
    addAudit({ action: `Ubah pengaturan ${categoryLabel}`, detail: 'Perubahan disimpan.' });
    setToast(`Pengaturan ${categoryLabel} disimpan.`);
    setTimeout(() => setToast(''), 2500);
  };

  const onSave = () => {
    const label = CATEGORIES.find((c) => c.key === active)?.label || active;
    if (active === 'accounting') {
      setConfirm({ label });
      return;
    }
    commit(label);
  };

  useEffect(() => {
    applyAppearance(loadSettings().appearance);
  }, []);

  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = 'Ada perubahan belum disimpan.';
      return e.returnValue;
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const SectionShell = ({ children }) => (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          {CATEGORIES.find((c) => c.key === active)?.label}
        </h3>
        <div className="flex items-center gap-2">
          {dirty && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: 'var(--warning)' }}>
              belum disimpan
            </span>
          )}
          <button
            onClick={onSave}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg text-white"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
          >
            <Save size={15} /> Simpan
          </button>
        </div>
      </div>
      {children}
    </div>
  );

  const renderBusiness = () => (
    <SectionShell>
      <Field label="Nama Usaha">
        <input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.business.name} onChange={(e) => update('business.name', e.target.value)} />
      </Field>
      <Field label="Logo" hint="PNG/JPG, maks 2MB.">
        <input type="file" accept="image/png,image/jpeg" className="text-sm" onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 2 * 1024 * 1024) { setToast('Ukuran logo maks 2MB.'); return; }
          const reader = new FileReader();
          reader.onloadend = () => { update('business.logo', reader.result); setStoreLogo(reader.result); };
          reader.readAsDataURL(file);
        }} />
        {draft.business.logo && <img src={draft.business.logo} alt="Pratinjau logo" className="w-14 h-14 rounded-full object-cover mt-2" />}
      </Field>
      <Field label="Alamat">
        <textarea className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} rows={2} value={draft.business.address} onChange={(e) => update('business.address', e.target.value)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="NPWP"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.business.npwp} onChange={(e) => update('business.npwp', e.target.value)} /></Field>
        <Field label="Telepon"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.business.phone} onChange={(e) => update('business.phone', e.target.value)} /></Field>
        <Field label="Email"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.business.email} onChange={(e) => update('business.email', e.target.value)} /></Field>
        <Field label="Zona Waktu">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.business.timezone} onChange={(e) => update('business.timezone', e.target.value)}>
            <option>Asia/Jakarta</option><option>Asia/Makassar</option><option>Asia/Jayapura</option>
          </select>
        </Field>
      </div>
    </SectionShell>
  );

  const renderAppearance = () => (
    <SectionShell>
      <Field label="Tema">
        <div className="grid grid-cols-3 gap-2">
          {THEME_MODES.map((m) => (
            <button key={m.key} onClick={() => setTheme(m.key)}
              className="px-3 py-2 rounded-lg border text-sm font-medium"
              style={{ ...inputStyle, outline: themeMode === m.key ? '2px solid var(--accent)' : 'none' }}>
              {m.label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Ukuran Font">
        <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.appearance.fontSize} onChange={(e) => update('appearance.fontSize', e.target.value)}>
          <option value="small">Kecil</option><option value="medium">Sedang</option><option value="large">Besar</option>
        </select>
      </Field>
      <Field label="Kepadatan Tabel">
        <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.appearance.density} onChange={(e) => update('appearance.density', e.target.value)}>
          <option value="comfortable">Nyaman</option><option value="compact">Ringkas</option>
        </select>
      </Field>
      <Toggle label="Mode akordeon sidebar" hint="Hanya satu grup menu terbuka setiap kali." checked={JSON.parse(localStorage.getItem('sidebar.accordion')) || false}
        onChange={(v) => { try { localStorage.setItem('sidebar.accordion', JSON.stringify(v)); } catch (e) { /* ignore */ } setToast('Preferensi sidebar diperbarui.'); }} />
      <button onClick={() => { try { localStorage.removeItem('sidebar.favorites'); localStorage.removeItem('sidebar.recent'); } catch (e) { /* ignore */ } setToast('Favorit & riwayat direset.'); }}
        className="mt-2 text-sm px-3 py-1.5 rounded-lg border" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
        Reset favorit & terakhir dibuka
      </button>
    </SectionShell>
  );

  const renderAccounting = () => (
    <SectionShell>
      <div className="mb-3 p-3 rounded-lg text-xs" style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: 'var(--warning)' }}>
        Perubahan di bagian ini berdampak pada data akuntansi. Akan diminta konfirmasi dan dicatat di audit log.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Mata Uang"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.currency} onChange={(e) => update('accounting.currency', e.target.value)} /></Field>
        <Field label="Format Angka">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.numberFormat} onChange={(e) => update('accounting.numberFormat', e.target.value)}>
            <option value="id-ID">1.000.000,00</option><option value="en-US">1,000,000.00</option>
          </select>
        </Field>
        <Field label="Format Tanggal">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.dateFormat} onChange={(e) => update('accounting.dateFormat', e.target.value)}>
            <option>dd/MM/yyyy</option><option>MM/dd/yyyy</option><option>yyyy-MM-dd</option>
          </select>
        </Field>
        <Field label="Awal Tahun Buku"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.fiscalYearStart} onChange={(e) => update('accounting.fiscalYearStart', e.target.value)} placeholder="MM-DD" /></Field>
        <Field label="Akun Pendapatan Default"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.defaultRevenueAccount} onChange={(e) => update('accounting.defaultRevenueAccount', e.target.value)} /></Field>
        <Field label="Akun Beban Default"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.defaultExpenseAccount} onChange={(e) => update('accounting.defaultExpenseAccount', e.target.value)} /></Field>
        <Field label="Metode HPP">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.accounting.cogsMethod} onChange={(e) => update('accounting.cogsMethod', e.target.value)}>
            <option value="average">Rata-rata (Average)</option><option value="fifo">FIFO</option><option value="lifo">LIFO</option>
          </select>
        </Field>
      </div>
      <Toggle label="Kunci periode" hint="Periode terkunci tidak bisa mengubah/menghapus transaksinya." checked={draft.accounting.periodLocked} onChange={(v) => update('accounting.periodLocked', v)} />
    </SectionShell>
  );

  const renderTax = () => (
    <SectionShell>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Tarif PPN (%)"><input type="number" className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.tax.ppnRate} onChange={(e) => update('tax.ppnRate', Number(e.target.value))} /></Field>
        <Field label="Pembulatan">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.tax.rounding} onChange={(e) => update('tax.rounding', e.target.value)}>
            <option value="none">Tanpa pembulatan</option><option value="100">Ribuan</option><option value="1000">Puluhan ribu</option>
          </select>
        </Field>
      </div>
      <Toggle label="Status PKP" hint="Pengusaha Kena Pajak." checked={draft.tax.pkpStatus} onChange={(v) => update('tax.pkpStatus', v)} />
    </SectionShell>
  );

  const renderNumbering = () => (
    <SectionShell>
      <Field label="Format Nomor" hint="Token: {PREFIX} {YYYY} {MM} {NNNN}">
        <input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.numbering.format} onChange={(e) => update('numbering.format', e.target.value)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Reset">
          <select className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.numbering.reset} onChange={(e) => update('numbering.reset', e.target.value)}>
            <option value="monthly">Bulanan</option><option value="yearly">Tahunan</option><option value="none">Tidak reset</option>
          </select>
        </Field>
        <Field label="Nomor Berikutnya"><input type="number" className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.numbering.nextInvoice} onChange={(e) => update('numbering.nextInvoice', Number(e.target.value))} /></Field>
      </div>
      <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: 'var(--surface-elevated)', color: 'var(--text-primary)' }}>
        Pratinjau: <span className="font-bold">{previewNextNumber(draft.numbering)}</span>
      </div>
      <Toggle label="Cegah duplikasi" checked={draft.numbering.preventDuplicate} onChange={(v) => update('numbering.preventDuplicate', v)} />
    </SectionShell>
  );

  const renderStock = () => (
    <SectionShell>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Ambang Stok Menipis Default"><input type="number" className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.stock.lowStockThreshold} onChange={(e) => update('stock.lowStockThreshold', Number(e.target.value))} /></Field>
        <Field label="Satuan"><input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={draft.stock.units} onChange={(e) => update('stock.units', e.target.value)} /></Field>
      </div>
      <Field label="Gudang" hint="Pisahkan dengan koma.">
        <input className="w-full px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={(draft.stock.warehouses || []).join(', ')} onChange={(e) => update('stock.warehouses', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
      </Field>
      <Toggle label="Izinkan stok minus" checked={draft.stock.allowNegative} onChange={(v) => update('stock.allowNegative', v)} />
    </SectionShell>
  );

  const renderNotifications = () => (
    <SectionShell>
      <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Kejadian</div>
      {[
        ['lowStock', 'Stok menipis'],
        ['dueReceivable', 'Piutang jatuh tempo'],
        ['duePayable', 'Utang jatuh tempo'],
        ['syncFailed', 'Sinkronisasi marketplace gagal'],
      ].map(([k, label]) => (
        <Toggle key={k} label={label} checked={draft.notifications.events[k]} onChange={(v) => update(`notifications.events.${k}`, v)} />
      ))}
      <div className="text-sm font-semibold mt-3 mb-1" style={{ color: 'var(--text-secondary)' }}>Kanal</div>
      <Toggle label="In-app" checked={draft.notifications.channels.inApp} onChange={(v) => update('notifications.channels.inApp', v)} />
      <Toggle label="Email" checked={draft.notifications.channels.email} onChange={(v) => update('notifications.channels.email', v)} />
    </SectionShell>
  );

  const renderUsers = () => <UsersSection theme={theme} />;
  const renderSecurity = () => <SecuritySection theme={theme} />;
  const renderAudit = () => <AuditSection theme={theme} />;
  const renderData = () => <DataSection theme={theme} />;

  const sectionMap = {
    business: renderBusiness,
    appearance: renderAppearance,
    accounting: renderAccounting,
    tax: renderTax,
    numbering: renderNumbering,
    stock: renderStock,
    notifications: renderNotifications,
    users: renderUsers,
    security: renderSecurity,
    audit: renderAudit,
    data: renderData,
  };

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {/* Navigasi kategori */}
      <div className="md:w-56 shrink-0">
        <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setActive(c.key)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap text-left"
              style={{
                backgroundColor: active === c.key ? 'var(--surface)' : 'transparent',
                color: active === c.key ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: active === c.key ? '1px solid var(--border)' : '1px solid transparent',
              }}
            >
              <c.icon size={16} /> {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Konten */}
      <div className="flex-1 min-w-0">
        {sectionMap[active]()}
      </div>

      {toast && (
        <div className="fixed bottom-4 right-4 z-[70] px-4 py-2 rounded-lg shadow-lg text-sm text-white" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}>
          {toast}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        theme={theme}
        title="Konfirmasi perubahan akuntansi"
        message="Perubahan tahun buku, metode HPP, akun default, atau kunci periode dapat memengaruhi laporan keuangan dan transaksi yang sudah ada. Perubahan ini akan dicatat di audit log. Lanjutkan?"
        confirmLabel="Ya, Simpan"
        onCancel={() => setConfirm(null)}
        onConfirm={() => { addAudit({ action: 'Konfirmasi perubahan akuntansi', detail: 'Pengguna menyetujui dampak perubahan.' }); commit(confirm?.label || 'akuntansi'); setConfirm(null); }}
      />
    </div>
  );
};

const UsersSection = ({ theme }) => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState({});
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ name: '', email: '', role: 'kasir' });

  const load = async () => {
    try {
      const [u, r] = await Promise.all([adminApi.getUsers(), adminApi.getRoles()]);
      setUsers(u.data?.users || []);
      setRoles(r.data?.roles || {});
      setMsg('');
    } catch (e) {
      setMsg('Server pengaturan tidak tersedia. Jalankan backend (server) untuk fitur ini.');
    }
  };
  useEffect(() => { load(); }, []);

  const invite = async () => {
    try {
      await adminApi.inviteUser(form);
      setForm({ name: '', email: '', role: 'kasir' });
      load();
    } catch (e) { setMsg(e.response?.data?.error || 'Gagal mengundang pengguna.'); }
  };

  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
      <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Pengguna & Hak Akses</h3>
      {msg && <div className="mb-3 text-xs p-2 rounded" style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: 'var(--warning)' }}>{msg}</div>}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3">
        <input className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <select className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          {Object.keys(roles).length ? Object.keys(roles).map((r) => <option key={r} value={r}>{r}</option>) : <option value="kasir">kasir</option>}
        </select>
        <button onClick={invite} className="px-3 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}>Undang</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead><tr style={{ color: 'var(--text-secondary)' }}><th className="text-left py-2">Nama</th><th className="text-left py-2">Email</th><th className="text-left py-2">Role</th><th className="text-left py-2">Status</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td className="py-2" style={{ color: 'var(--text-primary)' }}>{u.name}</td>
                <td className="py-2" style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                <td className="py-2" style={{ color: 'var(--text-secondary)' }}>{u.role}</td>
                <td className="py-2" style={{ color: u.active ? 'var(--success)' : 'var(--text-muted)' }}>{u.active ? 'Aktif' : 'Nonaktif'}</td>
              </tr>
            ))}
            {users.length === 0 && !msg && <tr><td colSpan={4} className="py-3 text-center" style={{ color: 'var(--text-muted)' }}>Belum ada pengguna.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SecuritySection = ({ theme }) => {
  const [sessions, setSessions] = useState([]);
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState({ current: '', next: '' });
  const load = async () => {
    try { const r = await adminApi.getSessions(); setSessions(r.data?.sessions || []); setMsg(''); }
    catch (e) { setMsg('Server tidak tersedia.'); }
  };
  useEffect(() => { load(); }, []);
  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
      <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Keamanan</h3>
      {msg && <div className="mb-3 text-xs p-2 rounded" style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: 'var(--warning)' }}>{msg}</div>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-3 items-end">
        <input type="password" className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} placeholder="Kata sandi saat ini" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
        <input type="password" className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} placeholder="Kata sandi baru" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <button onClick={async () => { try { await adminApi.changePassword(pw); setMsg('Kata sandi diperbarui.'); setPw({ current: '', next: '' }); } catch (e) { setMsg(e.response?.data?.error || 'Gagal mengganti kata sandi.'); } }} className="px-3 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}>Ganti Sandi</button>
      </div>
      <div className="text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Sesi Aktif</div>
      {sessions.map((s) => (
        <div key={s.id} className="flex items-center justify-between py-1 text-sm" style={{ borderTop: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-primary)' }}>{s.device || 'Perangkat'} — {s.ip || '-'}</span>
          <span style={{ color: 'var(--text-muted)' }}>{s.lastActive || '-'}</span>
        </div>
      ))}
      {sessions.length === 0 && !msg && <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Tidak ada sesi tercatat.</div>}
      <button onClick={async () => { try { await adminApi.revokeAllSessions(); load(); setMsg('Semua sesi lain dikeluarkan.'); } catch (e) { setMsg('Gagal.'); } }} className="mt-3 text-sm px-3 py-1.5 rounded-lg border" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
        Logout dari semua perangkat
      </button>
      <div className="mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>2FA (TOTP) & rate limit login diaktifkan di tingkat server.</div>
    </div>
  );
};

const AuditSection = ({ theme }) => {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('');
  useEffect(() => {
    const load = () => setLogs(loadAudit());
    load();
    try { adminApi.getAudit().then((r) => { if (r.data?.logs) setLogs(r.data.logs); }).catch(() => {}); } catch (e) { /* ignore */ }
  }, []);
  const filtered = logs.filter((l) => !filter || `${l.action} ${l.detail} ${l.actor}`.toLowerCase().includes(filter.toLowerCase()));
  const download = () => {
    const blob = new Blob([exportAuditCsv()], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'audit-trail.csv';
    link.click();
  };
  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Audit Trail</h3>
        <div className="flex gap-2">
          <input className="px-3 py-1.5 rounded-lg border text-sm" style={inputStyle} placeholder="Cari..." value={filter} onChange={(e) => setFilter(e.target.value)} />
          <button onClick={download} className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}>Ekspor CSV</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead><tr style={{ color: 'var(--text-secondary)' }}><th className="text-left py-2">Waktu</th><th className="text-left py-2">Aktuator</th><th className="text-left py-2">Aksi</th><th className="text-left py-2">Detail</th></tr></thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td className="py-2 whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{new Date(l.time).toLocaleString('id-ID')}</td>
                <td className="py-2" style={{ color: 'var(--text-secondary)' }}>{l.actor}</td>
                <td className="py-2" style={{ color: 'var(--text-primary)' }}>{l.action}</td>
                <td className="py-2" style={{ color: 'var(--text-muted)' }}>{l.detail}</td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={4} className="py-3 text-center" style={{ color: 'var(--text-muted)' }}>Belum ada catatan audit.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DataSection = ({ theme }) => {
  const [msg, setMsg] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [typed, setTyped] = useState('');
  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
      <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Data & Cadangan</h3>
      {msg && <div className="mb-3 text-xs p-2 rounded" style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: 'var(--warning)' }}>{msg}</div>}
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={async () => { try { const r = await adminApi.exportData('all'); setMsg(`Ekspor disiapkan: ${r.data?.count ?? 0} baris.`); } catch (e) { setMsg('Gagal ekspor.'); } }} className="px-3 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}>Ekspor Data (CSV)</button>
        <button onClick={async () => { try { await adminApi.importPreview?.(); } catch (e) { /* ignore */ } setMsg('Impor Excel: validasi & pratinjau kesalahan (mock).'); }} className="px-3 py-2 rounded-lg text-sm border" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>Impor Excel</button>
        <button onClick={async () => { try { await adminApi.backup?.(); setMsg('Backup dibuat (mock).'); } catch (e) { setMsg('Gagal backup.'); } }} className="px-3 py-2 rounded-lg text-sm border" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>Backup</button>
      </div>
      <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-elevated)' }}>
        <div className="text-sm font-semibold mb-2" style={{ color: 'var(--danger)' }}>Hapus Data Uji</div>
        <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>Ketik <b>HAPUS</b> untuk mengonfirmasi.</p>
        <div className="flex gap-2">
          <input className="px-3 py-2 rounded-lg border text-sm" style={inputStyle} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="HAPUS" />
          <button disabled={typed !== 'HAPUS'} onClick={async () => { try { await adminApi.deleteTestData(typed); setMsg('Data uji dihapus.'); setTyped(''); } catch (e) { setMsg(e.response?.data?.error || 'Gagal menghapus.'); } }} className="px-3 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50" style={{ backgroundColor: 'var(--danger)', color: '#fff' }}>Hapus</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsContent;