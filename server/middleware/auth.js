const ROLES = { OWNER: 'owner', ADMIN: 'admin', ACCOUNTANT: 'accountant', VIEWER: 'viewer' };

/**
 * Autentikasi sederhana berbasis API key (Bearer) untuk endpoint integrasi.
 * Di produksi, ganti dengan JWT/session + otorisasi role yang sesungguhnya.
 */
const authMiddleware = (req, res, next) => {
  const apiKey = process.env.INTEGRATIONS_API_KEY;
  if (!apiKey) {
    // Jika tidak dikonfigurasi, tolak dengan aman (fail-closed).
    return res.status(503).json({ success: false, error: 'Integrasi belum dikonfigurasi (INTEGRATIONS_API_KEY kosong).' });
  }
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || token !== apiKey) {
    return res.status(401).json({ success: false, error: 'Tidak terautentikasi.' });
  }
  req.user = { role: process.env.INTEGRATIONS_ROLE || ROLES.OWNER };
  next();
};

const requireRole = (...allowed) => (req, res, next) => {
  if (!req.user || !allowed.includes(req.user.role)) {
    return res.status(403).json({ success: false, error: 'Akses ditolak.' });
  }
  next();
};

module.exports = { authMiddleware, requireRole, ROLES };