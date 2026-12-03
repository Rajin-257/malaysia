const { env } = require('./environment');

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: env.nodeEnv === 'production' ? 'strict' : 'lax',
  maxAge: 8 * 60 * 60 * 1000,
  path: '/',
};

module.exports = { cookieOptions };
