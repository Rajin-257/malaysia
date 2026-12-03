const { prisma } = require('../../config/database');
const { hashPassword } = require('../../utils/password');
const { AppError } = require('../../utils/errors');
const { writeAuditLog } = require('../../services/auditService');

async function dashboard(_req, res) {
  const [hospitals, agencies, workers, reports, activeHospitals] = await Promise.all([
    prisma.hospital.count(),
    prisma.agency.count(),
    prisma.worker.count(),
    prisma.medicalReport.count(),
    prisma.hospital.count({ where: { status: 'ACTIVE' } }),
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        hospitals,
        activeHospitals,
        agencies,
        workers,
        reports,
      },
    },
  });
}

async function createHospital(req, res) {
  const { name, username, password, email, mobile } = req.body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    throw new AppError('Username or email already exists', 409, 'DUPLICATE');
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.$transaction(async (tx) => {
    const hospital = await tx.hospital.create({
      data: {
        name,
        email,
        mobile: mobile || null,
        status: 'ACTIVE',
      },
    });

    const user = await tx.user.create({
      data: {
        hospitalId: hospital.id,
        name,
        username,
        email,
        mobile: mobile || null,
        passwordHash,
        role: 'HOSPITAL',
        status: 'ACTIVE',
      },
    });

    return { hospital, user };
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'HOSPITAL_CREATED',
    entityType: 'hospital',
    entityId: result.hospital.id,
    req,
    metadata: { username },
  });

  res.status(201).json({
    success: true,
    data: {
      hospital: result.hospital,
      username: result.user.username,
    },
  });
}

async function listHospitals(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const q = String(req.query.q || '').trim();

  const where = q
    ? {
        OR: [
          { name: { contains: q } },
          { email: { contains: q } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.hospital.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { workers: true, agents: true } },
        users: {
          where: { role: 'HOSPITAL' },
          select: { id: true, username: true, email: true, lastLoginAt: true },
          take: 1,
        },
      },
    }),
    prisma.hospital.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
}

async function getHospital(req, res) {
  const hospital = await prisma.hospital.findUnique({
    where: { id: req.params.id },
    include: {
      _count: { select: { workers: true, agents: true, reports: true } },
      users: {
        where: { role: 'HOSPITAL' },
        select: {
          id: true,
          username: true,
          email: true,
          mobile: true,
          status: true,
          lastLoginAt: true,
        },
      },
    },
  });

  if (!hospital) {
    throw new AppError('Hospital not found', 404, 'NOT_FOUND');
  }

  res.json({ success: true, data: hospital });
}

async function updateHospital(req, res) {
  const hospital = await prisma.hospital.findUnique({ where: { id: req.params.id } });
  if (!hospital) {
    throw new AppError('Hospital not found', 404, 'NOT_FOUND');
  }

  const updated = await prisma.hospital.update({
    where: { id: hospital.id },
    data: {
      name: req.body.name ?? hospital.name,
      email: req.body.email ?? hospital.email,
      mobile: req.body.mobile === undefined ? hospital.mobile : req.body.mobile || null,
    },
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'HOSPITAL_UPDATED',
    entityType: 'hospital',
    entityId: hospital.id,
    req,
  });

  res.json({ success: true, data: updated });
}

async function updateHospitalStatus(req, res) {
  const hospital = await prisma.hospital.findUnique({ where: { id: req.params.id } });
  if (!hospital) {
    throw new AppError('Hospital not found', 404, 'NOT_FOUND');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const h = await tx.hospital.update({
      where: { id: hospital.id },
      data: { status: req.body.status },
    });

    await tx.user.updateMany({
      where: { hospitalId: hospital.id, role: 'HOSPITAL' },
      data: { status: req.body.status },
    });

    return h;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'HOSPITAL_STATUS_CHANGED',
    entityType: 'hospital',
    entityId: hospital.id,
    req,
    metadata: { status: req.body.status },
  });

  res.json({ success: true, data: updated });
}

async function resetHospitalPassword(req, res) {
  const user = await prisma.user.findFirst({
    where: { hospitalId: req.params.id, role: 'HOSPITAL' },
  });
  if (!user) {
    throw new AppError('Hospital account not found', 404, 'NOT_FOUND');
  }

  const passwordHash = await hashPassword(req.body.password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'HOSPITAL_PASSWORD_RESET',
    entityType: 'user',
    entityId: user.id,
    req,
  });

  res.json({ success: true, message: 'Hospital password reset successfully' });
}

module.exports = {
  dashboard,
  createHospital,
  listHospitals,
  getHospital,
  updateHospital,
  updateHospitalStatus,
  resetHospitalPassword,
};
