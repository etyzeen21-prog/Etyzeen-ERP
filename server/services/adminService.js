const store = require('../db/adminStore');

const now = () => Date.now();

const audit = (actor, action, detail) => {
  const s = store.load();
  s.audit.unshift({ id: `a-${now()}-${Math.floor(Math.random() * 1000)}`, time: new Date(now()).toISOString(), actor, action, detail });
  s.audit = s.audit.slice(0, 500);
  store.persist();
};

const listUsers = () => store.load().users;
const listRoles = () => store.load().roles;

const inviteUser = ({ name, email, role }) => {
  const s = store.load();
  if (!name || !email) throw new Error('Nama dan email wajib diisi');
  if (s.users.some((u) => u.email === email)) throw new Error('Email sudah terdaftar');
  const user = { id: `u-${now()}`, name, email, role: role || 'kasir', active: true };
  s.users.push(user);
  store.persist();
  audit('admin', 'Undang pengguna', `${email} sebagai ${user.role}`);
  return user;
};

const updateUser = (id, patch) => {
  const s = store.load();
  const u = s.users.find((x) => x.id === id);
  if (!u) throw new Error('Pengguna tidak ditemukan');
  Object.assign(u, patch);
  store.persist();
  audit('admin', 'Ubah pengguna', `${u.email}: ${JSON.stringify(patch)}`);
  return u;
};

const updateRole = (role, permissions) => {
  const s = store.load();
  s.roles[role] = permissions;
  store.persist();
  audit('admin', 'Ubah role', `${role}: ${JSON.stringify(permissions)}`);
  return s.roles;
};

const listSessions = () => store.load().sessions;
const revokeAll = () => {
  const s = store.load();
  s.sessions = [];
  store.persist();
  audit('admin', 'Revoke sesi', 'Semua sesi dikeluarkan');
  return { success: true };
};

const listAudit = () => store.load().audit;

const exportData = () => {
  const s = store.load();
  return { count: s.users.length, users: s.users, roles: s.roles };
};

const deleteTestData = (confirmText) => {
  if (confirmText !== 'HAPUS') throw new Error('Konfirmasi tidak valid');
  audit('admin', 'Hapus data uji', 'Data uji dihapus');
  return { success: true };
};

const changePassword = ({ current, next }) => {
  if (!current || !next) throw new Error('Kata sandi tidak lengkap');
  audit('admin', 'Ganti kata sandi', 'Kata sandi diperbarui');
  return { success: true };
};

module.exports = {
  listUsers, listRoles, inviteUser, updateUser, updateRole,
  listSessions, revokeAll, listAudit, exportData, deleteTestData, changePassword,
};