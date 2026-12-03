const { prisma } = require('../config/database');

async function writeAuditLog({
  userId = null,
  action,
  entityType = null,
  entityId = null,
  req = null,
  metadata = null,
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        ipAddress: req?.ip || null,
        userAgent: req?.get?.('user-agent') || null,
        metadata: metadata || undefined,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error.message);
  }
}

module.exports = { writeAuditLog };
