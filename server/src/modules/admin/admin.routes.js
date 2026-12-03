const express = require('express');
const { asyncHandler } = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const { validate } = require('../../middleware/validate');
const {
  createHospitalSchema,
  updateHospitalSchema,
  statusSchema,
  resetPasswordSchema,
} = require('./admin.schemas');
const controller = require('./admin.controller');

const router = express.Router();

router.use(authenticate, requireRole('SUPER_ADMIN'));

router.get('/dashboard', asyncHandler(controller.dashboard));
router.post('/hospitals', validate(createHospitalSchema), asyncHandler(controller.createHospital));
router.get('/hospitals', asyncHandler(controller.listHospitals));
router.get('/hospitals/:id', asyncHandler(controller.getHospital));
router.patch('/hospitals/:id', validate(updateHospitalSchema), asyncHandler(controller.updateHospital));
router.patch(
  '/hospitals/:id/status',
  validate(statusSchema),
  asyncHandler(controller.updateHospitalStatus)
);
router.post(
  '/hospitals/:id/reset-password',
  validate(resetPasswordSchema),
  asyncHandler(controller.resetHospitalPassword)
);

module.exports = router;
