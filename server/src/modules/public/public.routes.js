const express = require('express');
const rateLimit = require('express-rate-limit');
const { asyncHandler } = require('../../utils/asyncHandler');
const { validate } = require('../../middleware/validate');
const { searchSchema, verifySchema } = require('./public.schemas');
const controller = require('./public.controller');

const router = express.Router();

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT', message: 'Too many public search attempts' },
  },
});

router.post('/report/search', publicLimiter, validate(searchSchema), asyncHandler(controller.searchReport));
router.post('/report/verify', publicLimiter, validate(verifySchema), asyncHandler(controller.verifyAndGet));
router.get('/report/:token', publicLimiter, asyncHandler(controller.getByToken));
router.get('/report/:token/download', publicLimiter, asyncHandler(controller.downloadByToken));

module.exports = router;
