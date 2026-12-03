const { z } = require('zod');

const searchSchema = z.object({
  passportNumber: z.string().min(6).max(12),
  workerName: z.string().min(2).max(150),
});

const verifySchema = z.object({
  passportNumber: z.string().min(6).max(12),
  workerName: z.string().min(2).max(150),
  accessCode: z.string().min(4).max(12).optional(),
});

module.exports = { searchSchema, verifySchema };
