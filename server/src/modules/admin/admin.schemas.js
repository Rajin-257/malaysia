const { z } = require('zod');

const createHospitalSchema = z.object({
  name: z.string().min(2).max(150),
  username: z.string().min(3).max(50),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
  email: z.string().email(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const updateHospitalSchema = z.object({
  name: z.string().min(2).max(150).optional(),
  email: z.string().email().optional(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
});

const statusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

const resetPasswordSchema = z.object({
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

module.exports = {
  createHospitalSchema,
  updateHospitalSchema,
  statusSchema,
  resetPasswordSchema,
};
