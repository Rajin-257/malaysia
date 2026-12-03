const crypto = require('crypto');
const { env } = require('../config/environment');

function normalizePassport(passportNumber) {
  return String(passportNumber || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

function getKeyBuffer(hexKey) {
  const buf = Buffer.from(hexKey, 'hex');
  if (buf.length !== 32) {
    throw new Error('Encryption keys must be 32 bytes (64 hex characters)');
  }
  return buf;
}

function encryptPassport(passportNumber) {
  const normalized = normalizePassport(passportNumber);
  const key = getKeyBuffer(env.passportEncryptionKey);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(normalized, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

function decryptPassport(payload) {
  const key = getKeyBuffer(env.passportEncryptionKey);
  const data = Buffer.from(payload, 'base64');
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const encrypted = data.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

function hashPassport(passportNumber) {
  const normalized = normalizePassport(passportNumber);
  const key = getKeyBuffer(env.passportHmacKey);
  return crypto.createHmac('sha256', key).update(normalized).digest('hex');
}

function maskPassport(passportNumber) {
  const normalized = normalizePassport(passportNumber);
  if (normalized.length <= 4) return '****';
  return `${'*'.repeat(Math.max(normalized.length - 4, 4))}${normalized.slice(-4)}`;
}

function last4(passportNumber) {
  const normalized = normalizePassport(passportNumber);
  return normalized.slice(-4);
}

function isValidPassportFormat(passportNumber) {
  const normalized = normalizePassport(passportNumber);
  return /^[A-Z0-9]{6,12}$/.test(normalized);
}

module.exports = {
  normalizePassport,
  encryptPassport,
  decryptPassport,
  hashPassport,
  maskPassport,
  last4,
  isValidPassportFormat,
};
