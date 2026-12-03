require('dotenv').config();

const required = [
  'DATABASE_URL',
  'JWT_SECRET',
  'PASSPORT_ENCRYPTION_KEY',
  'PASSPORT_HMAC_KEY',
];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  cookieName: process.env.COOKIE_NAME || 'mrms_token',
  passportEncryptionKey: process.env.PASSPORT_ENCRYPTION_KEY,
  passportHmacKey: process.env.PASSPORT_HMAC_KEY,
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 10),
  storagePath: process.env.STORAGE_PATH || './storage/private',
  superAdmin: {
    username: process.env.SUPER_ADMIN_USERNAME || 'superadmin',
    password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
    email: process.env.SUPER_ADMIN_EMAIL || 'admin@medicalreports.local',
    name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
  },
};

module.exports = { env };
