const { z } = require('zod');

const createAgentSchema = z.object({
  name: z.string().min(2).max(100),
  username: z.string().min(3).max(50),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
  email: z.string().email(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const updateAgentSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
});

const statusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

const resetAgentPasswordSchema = z.object({
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const createAgencySchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
  username: z.string().min(3).max(50),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const updateAgencySchema = z.object({
  name: z.string().min(2).max(150).optional(),
  email: z.string().email().optional(),
  mobile: z.string().min(6).max(20).optional().or(z.literal('')),
});

const createWorkerSchema = z.object({
  workerName: z.string().min(2).max(150),
  passportNumber: z.string().min(6).max(12),
  agencyId: z.string().uuid(),
  notes: z.string().max(2000).optional().or(z.literal('')),
});

const updateWorkerSchema = z.object({
  workerName: z.string().min(2).max(150).optional(),
  agencyId: z.string().uuid().optional(),
  notes: z.string().max(2000).optional().or(z.literal('')),
});

const updateReportStatusSchema = z.object({
  status: z.enum(['PENDING', 'UPLOADED', 'FIT', 'UNFIT', 'FAILED_UP', 'UNDER_REVIEW']),
  remarks: z.string().max(2000).optional().or(z.literal('')),
  details: z.string().max(5000).optional().or(z.literal('')),
});

const uploadReportMetaSchema = z.object({
  details: z.string().max(5000).optional().or(z.literal('')),
  status: z.enum(['UPLOADED', 'FIT', 'UNFIT', 'FAILED_UP', 'UNDER_REVIEW']).optional(),
});

module.exports = {
  createAgentSchema,
  updateAgentSchema,
  statusSchema,
  resetAgentPasswordSchema,
  createAgencySchema,
  updateAgencySchema,
  createWorkerSchema,
  updateWorkerSchema,
  updateReportStatusSchema,
  uploadReportMetaSchema,
};
