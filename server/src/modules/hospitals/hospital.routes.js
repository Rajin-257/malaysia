const express = require('express');
const { asyncHandler } = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const { validate } = require('../../middleware/validate');
const { upload } = require('../../middleware/upload');
const {
  createAgentSchema,
  updateAgentSchema,
  statusSchema,
  resetAgentPasswordSchema,
  createAgencySchema,
  updateAgencySchema,
  createWorkerSchema,
  updateWorkerSchema,
  updateReportStatusSchema,
} = require('./hospital.schemas');
const controller = require('./hospital.controller');

const router = express.Router();

router.use(authenticate, requireRole('HOSPITAL'));

router.get('/dashboard', asyncHandler(controller.dashboard));

router.post('/agents', validate(createAgentSchema), asyncHandler(controller.createAgent));
router.get('/agents', asyncHandler(controller.listAgents));
router.patch('/agents/:id', validate(updateAgentSchema), asyncHandler(controller.updateAgent));
router.patch('/agents/:id/status', validate(statusSchema), asyncHandler(controller.updateAgentStatus));
router.post(
  '/agents/:id/reset-password',
  validate(resetAgentPasswordSchema),
  asyncHandler(controller.resetAgentPassword)
);

router.post('/agencies', validate(createAgencySchema), asyncHandler(controller.createAgency));
router.get('/agencies', asyncHandler(controller.listAgencies));
router.patch('/agencies/:id', validate(updateAgencySchema), asyncHandler(controller.updateAgency));

router.post('/workers', validate(createWorkerSchema), asyncHandler(controller.createWorker));
router.get('/workers', asyncHandler(controller.listWorkers));
router.get('/workers/search', asyncHandler(controller.searchWorkers));
router.get('/workers/:id', asyncHandler(controller.getWorker));
router.patch('/workers/:id', validate(updateWorkerSchema), asyncHandler(controller.updateWorker));

router.post(
  '/workers/:id/reports',
  upload.single('file'),
  asyncHandler(controller.uploadReport)
);
router.get('/workers/:id/reports', asyncHandler(controller.listWorkerReports));

router.get('/reports', asyncHandler(controller.listReports));
router.get('/reports/:id', asyncHandler(controller.getReport));
router.patch(
  '/reports/:id/status',
  validate(updateReportStatusSchema),
  asyncHandler(controller.updateReportStatus)
);
router.get('/reports/:id/download', asyncHandler(controller.downloadReport));
router.get('/reports/:id/history', asyncHandler(controller.reportHistory));

module.exports = router;
