const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const { env } = require('../config/environment');
const { AppError } = require('../utils/errors');

const storageRoot = path.resolve(process.cwd(), env.storagePath);

async function ensureStorage() {
  await fsp.mkdir(storageRoot, { recursive: true });
}

function isPdfBuffer(buffer) {
  if (!buffer || buffer.length < 5) return false;
  const header = buffer.subarray(0, 5).toString('utf8');
  return header === '%PDF-';
}

async function storePdf(file) {
  await ensureStorage();

  if (!file) {
    throw new AppError('PDF file is required', 400, 'FILE_REQUIRED');
  }

  if (file.mimetype !== 'application/pdf') {
    throw new AppError('Only PDF files are allowed', 400, 'INVALID_MIME');
  }

  if (!isPdfBuffer(file.buffer)) {
    throw new AppError('Invalid PDF file signature', 400, 'INVALID_PDF');
  }

  const maxBytes = env.maxUploadMb * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new AppError(`File exceeds maximum size of ${env.maxUploadMb}MB`, 400, 'FILE_TOO_LARGE');
  }

  const storageKey = `${randomUUID()}.pdf`;
  const absolutePath = path.join(storageRoot, storageKey);
  await fsp.writeFile(absolutePath, file.buffer);

  return {
    storageKey,
    originalFilename: file.originalname,
    fileSize: file.size,
    mimeType: 'application/pdf',
  };
}

function resolveStoragePath(storageKey) {
  if (!storageKey || storageKey.includes('..') || storageKey.includes('/') || storageKey.includes('\\')) {
    throw new AppError('Invalid file reference', 400, 'INVALID_STORAGE_KEY');
  }
  return path.join(storageRoot, storageKey);
}

async function readPdfStream(storageKey) {
  const absolutePath = resolveStoragePath(storageKey);
  if (!fs.existsSync(absolutePath)) {
    throw new AppError('Report file not found', 404, 'FILE_NOT_FOUND');
  }
  return fs.createReadStream(absolutePath);
}

module.exports = {
  ensureStorage,
  storePdf,
  readPdfStream,
  resolveStoragePath,
  isPdfBuffer,
};
