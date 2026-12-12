const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'admin.json');

const DEFAULT_ROLES = {
  admin: { view: true, create: true, edit: true, delete: true },
  kasir: { view: true, create: true, edit: false, delete: false },
  gudang: { view: true, create: true, edit: true, delete: false },
  akuntan: { view: true, create: true, edit: true, delete: false },
};

const empty = () => ({
  users: [{ id: 'u-1', name: 'Pemilik', email: 'owner@etyzeen.local', role: 'admin', active: true }],
  roles: DEFAULT_ROLES,
  sessions: [],
  audit: [],
});

const ensure = () => {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
};

let cache = null;
const load = () => {
  ensure();
  if (cache) return cache;
  try {
    cache = fs.existsSync(FILE) ? { ...empty(), ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } : empty();
  } catch (e) {
    cache = empty();
  }
  return cache;
};
const persist = () => {
  ensure();
  fs.writeFileSync(FILE, JSON.stringify(cache, null, 2), 'utf8');
};
const reset = () => { cache = null; };

module.exports = { load, persist, reset, DEFAULT_ROLES };