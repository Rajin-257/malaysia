const express = require('express');
const { asyncHandler } = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const { sanitizeUser } = require('../auth/auth.controller');

const router = express.Router();

router.use(authenticate, requireRole('AGENT'));

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: {
        message:
          'Agent operational permissions are limited. Contact your hospital administrator for workflow access.',
        user: sanitizeUser(req.user),
        hospital: req.user.hospital
          ? { id: req.user.hospital.id, name: req.user.hospital.name }
          : null,
      },
    });
  })
);

module.exports = router;
