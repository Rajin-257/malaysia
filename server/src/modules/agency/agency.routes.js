const express = require('express');
const { asyncHandler } = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const controller = require('./agency.controller');

const router = express.Router();

router.use(authenticate, requireRole('AGENCY'));

router.get('/dashboard', asyncHandler(controller.dashboard));
router.get('/workers/search', asyncHandler(controller.searchWorkers));
router.get('/workers/:id', asyncHandler(controller.getWorker));
router.get('/reports', asyncHandler(controller.listReports));
router.get('/reports/:id', asyncHandler(controller.getReport));
router.get('/reports/:id/download', asyncHandler(controller.downloadReport));

module.exports = router;
