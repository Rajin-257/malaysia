const { prisma } = require('../../config/database');
const { env } = require('../../config/environment');
const { cookieOptions } = require('../../config/security');
const { hashPassword, verifyPassword } = require('../../utils/password');
const { signAccessToken, generateOpaqueToken, hashToken } = require('../../utils/tokens');
const { AppError } = require('../../utils/errors');
const { writeAuditLog } = require('../../services/auditService');

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    status: user.status,
    hospitalId: user.hospitalId,
    agencyId: user.agencyId,
    hospital: user.hospital
      ? { id: user.hospital.id, name: user.hospital.name, status: user.hospital.status }
      : null,
    agency: user.agency
      ? { id: user.agency.id, name: user.agency.name, status: user.agency.status }
      : null,
    lastLoginAt: user.lastLoginAt,
  };
}

async function login(req, res) {
  const { username, password } = req.body;

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email: username }],
    },
    include: { hospital: true, agency: true },
  });

  if (!user) {
    await writeAuditLog({ action: 'LOGIN_FAILED', req, metadata: { username } });
    throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    await writeAuditLog({
      userId: user.id,
      action: 'LOGIN_FAILED',
      req,
      metadata: { username },
    });
    throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError('Account is inactive', 403, 'ACCOUNT_INACTIVE');
  }

  const token = signAccessToken({
    sub: user.id,
    role: user.role,
    hospitalId: user.hospitalId,
    agencyId: user.agencyId,
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await writeAuditLog({ userId: user.id, action: 'LOGIN_SUCCESS', req });

  res.cookie(env.cookieName, token, cookieOptions);
  res.json({ success: true, data: { user: sanitizeUser(user) } });
}

async function logout(req, res) {
  if (req.user) {
    await writeAuditLog({ userId: req.user.id, action: 'LOGOUT', req });
  }
  res.clearCookie(env.cookieName, { ...cookieOptions, maxAge: undefined });
  res.json({ success: true, message: 'Logged out' });
}

async function me(req, res) {
  res.json({ success: true, data: { user: sanitizeUser(req.user) } });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const valid = await verifyPassword(currentPassword, req.user.passwordHash);
  if (!valid) {
    throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash },
  });

  await writeAuditLog({ userId: req.user.id, action: 'PASSWORD_CHANGED', req });

  res.clearCookie(env.cookieName, { ...cookieOptions, maxAge: undefined });
  res.json({
    success: true,
    message: 'Password updated. Please log in again.',
  });
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to avoid account enumeration
  if (user) {
    const token = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt,
      },
    });

    await writeAuditLog({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      req,
    });

    // In production, email this token. For local demo we return it in non-production.
    if (env.nodeEnv !== 'production') {
      return res.json({
        success: true,
        message: 'If the email exists, a reset token was generated.',
        data: { resetToken: token },
      });
    }
  }

  res.json({
    success: true,
    message: 'If the email exists, a reset token was generated.',
  });
}

async function resetPassword(req, res) {
  const { token, newPassword } = req.body;
  const tokenHash = hashToken(token);

  const record = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!record) {
    throw new AppError('Invalid or expired reset token', 400, 'INVALID_TOKEN');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  await writeAuditLog({
    userId: record.userId,
    action: 'PASSWORD_RESET_COMPLETED',
    req,
  });

  res.json({ success: true, message: 'Password has been reset' });
}

module.exports = {
  login,
  logout,
  me,
  changePassword,
  forgotPassword,
  resetPassword,
  sanitizeUser,
};
