const express = require('express');
const authRoutes = require('../modules/auth/auth.routes');
const adminRoutes = require('../modules/admin/admin.routes');
const hospitalRoutes = require('../modules/hospitals/hospital.routes');
const agencyRoutes = require('../modules/agency/agency.routes');
const agentRoutes = require('../modules/agents/agent.routes');
const publicRoutes = require('../modules/public/public.routes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/hospital', hospitalRoutes);
router.use('/agency', agencyRoutes);
router.use('/agent', agentRoutes);
router.use('/public', publicRoutes);

module.exports = router;
