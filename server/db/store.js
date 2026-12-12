const fs = require('fs');
const path = require('path');
const { emptyState } = require('./schema');

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'data.json');

const ensureDir = () => {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
};

const load = () => {
  ensureDir();
  try {
    if (!fs.existsSync(DATA_FILE)) return emptyState();
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...emptyState(), ...parsed };
  } catch (e) {
    return emptyState();
  }
};

const save = (state) => {
  ensureDir();
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
};

let cache = null;

const getState = () => {
  if (!cache) cache = load();
  return cache;
};

const persist = () => save(cache || load());

const resetCache = () => {
  cache = null;
};

module.exports = { getState, persist, resetCache, DATA_FILE };