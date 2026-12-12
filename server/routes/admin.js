const express = require('express');
const service = require('../services/adminService');
const { authMiddleware, requireRole, ROLES } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/users', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json({ success: true, users: service.listUsers() }));
router.post('/users', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  try { res.json({ success: true, user: service.inviteUser(req.body || {}) }); }
  catch (e) { res.status(400).json({ success: false, error: e.message }); }
});
router.put('/users/:id', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  try { res.json({ success: true, user: service.updateUser(req.params.id, req.body || {}) }); }
  catch (e) { res.status(400).json({ success: false, error: e.message }); }
});

router.get('/roles', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json({ success: true, roles: service.listRoles() }));
router.put('/roles/:role', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json({ success: true, roles: service.updateRole(req.params.role, req.body?.permissions || {}) }));

router.get('/sessions', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json({ success: true, sessions: service.listSessions() }));
router.post('/sessions/revoke-all', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json(service.revokeAll()));

router.get('/audit', requireRole(ROLES.OWNER, ROLES.ADMIN, ROLES.ACCOUNTANT), (req, res) => res.json({ success: true, logs: service.listAudit() }));

router.get('/data/export', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => res.json({ success: true, ...service.exportData() }));
router.post('/data/delete-test', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  try { res.json(service.deleteTestData(req.body?.confirmText)); }
  catch (e) { res.status(400).json({ success: false, error: e.message }); }
});

router.post('/security/password', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  try { res.json(service.changePassword(req.body || {})); }
  catch (e) { res.status(400).json({ success: false, error: e.message }); }
});

module.exports = router;