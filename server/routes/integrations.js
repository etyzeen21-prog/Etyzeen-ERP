const express = require('express');
const service = require('../services/integrationService');
const { authMiddleware, requireRole, ROLES } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.get('/connections', (req, res) => {
  res.json({ success: true, connections: service.getConnections() });
});

router.get('/logs', (req, res) => {
  res.json({ success: true, logs: service.getLogs() });
});

router.get('/oauth/:platform/start', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  try {
    const result = service.startOAuth(req.params.platform);
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/oauth/:platform/callback', requireRole(ROLES.OWNER, ROLES.ADMIN), async (req, res) => {
  try {
    const { code, state } = req.body;
    const connection = await service.completeOAuth(req.params.platform, { code, state });
    res.json({ success: true, connection });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/sync/:platform', requireRole(ROLES.OWNER, ROLES.ADMIN, ROLES.ACCOUNTANT), async (req, res) => {
  const result = await service.syncNow(req.params.platform);
  res.json({ success: result.result !== 'failed', ...result });
});

router.post('/sync', requireRole(ROLES.OWNER, ROLES.ADMIN, ROLES.ACCOUNTANT), async (req, res) => {
  const result = await service.syncNow(null);
  res.json({ success: true, result });
});

router.put('/:platform/settings', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  const connection = service.updateSettings(req.params.platform, req.body || {});
  res.json({ success: true, connection });
});

router.post('/:platform/disconnect', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  service.disconnect(req.params.platform);
  res.json({ success: true });
});

router.get('/sku-mappings', (req, res) => {
  res.json({ success: true, mappings: service.getSkuMappings() });
});

router.put('/sku-mappings', requireRole(ROLES.OWNER, ROLES.ADMIN), (req, res) => {
  const mappings = service.saveSkuMappings(req.body?.mappings || []);
  res.json({ success: true, mappings });
});

module.exports = router;