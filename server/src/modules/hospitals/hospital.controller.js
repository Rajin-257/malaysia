const { prisma } = require('../../config/database');
const { hashPassword } = require('../../utils/password');
const { AppError } = require('../../utils/errors');
const { writeAuditLog } = require('../../services/auditService');
const { storePdf, readPdfStream } = require('../../services/fileStorage');
const {
  encryptPassport,
  decryptPassport,
  hashPassport,
  maskPassport,
  last4,
  isValidPassportFormat,
  normalizePassport,
} = require('../../utils/passportCrypto');
const { assertHospitalOwns } = require('../../middleware/tenantAccess');

function hospitalIdOf(user) {
  if (!user.hospitalId) {
    throw new AppError('Hospital context required', 403, 'FORBIDDEN');
  }
  return user.hospitalId;
}

function serializeWorker(worker, { revealPassport = false } = {}) {
  const passport = decryptPassport(worker.passportNumberEncrypted);
  return {
    id: worker.id,
    workerName: worker.workerName,
    passportNumber: revealPassport ? passport : maskPassport(passport),
    passportLast4: worker.passportLast4,
    notes: worker.notes,
    registrationDate: worker.registrationDate,
    hospitalId: worker.hospitalId,
    agencyId: worker.agencyId,
    agency: worker.agency
      ? { id: worker.agency.id, name: worker.agency.name }
      : undefined,
    hospital: worker.hospital
      ? { id: worker.hospital.id, name: worker.hospital.name }
      : undefined,
    reports: worker.reports,
    latestReport: worker.reports?.[0] || null,
    createdAt: worker.createdAt,
    updatedAt: worker.updatedAt,
  };
}

async function dashboard(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalWorkers,
    totalReports,
    fit,
    unfit,
    failedUp,
    pending,
    todayWorkers,
    agents,
    agencies,
    recentWorkers,
  ] = await Promise.all([
    prisma.worker.count({ where: { hospitalId } }),
    prisma.medicalReport.count({ where: { hospitalId } }),
    prisma.medicalReport.count({ where: { hospitalId, status: 'FIT' } }),
    prisma.medicalReport.count({ where: { hospitalId, status: 'UNFIT' } }),
    prisma.medicalReport.count({ where: { hospitalId, status: 'FAILED_UP' } }),
    prisma.medicalReport.count({
      where: { hospitalId, status: { in: ['PENDING', 'UPLOADED', 'UNDER_REVIEW'] } },
    }),
    prisma.worker.count({ where: { hospitalId, registrationDate: { gte: startOfDay } } }),
    prisma.agent.count({ where: { hospitalId } }),
    prisma.hospitalAgency.count({ where: { hospitalId } }),
    prisma.worker.findMany({
      where: { hospitalId },
      orderBy: { registrationDate: 'desc' },
      take: 8,
      include: {
        agency: { select: { id: true, name: true } },
        reports: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    }),
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        totalWorkers,
        totalReports,
        fit,
        unfit,
        failedUp,
        pending,
        todayWorkers,
        agents,
        agencies,
      },
      recentWorkers: recentWorkers.map((w) => serializeWorker(w)),
    },
  });
}

async function createAgent(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const { name, username, password, email, mobile } = req.body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    throw new AppError('Username or email already exists', 409, 'DUPLICATE');
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        hospitalId,
        name,
        username,
        email,
        mobile: mobile || null,
        passwordHash,
        role: 'AGENT',
        status: 'ACTIVE',
      },
    });

    const agent = await tx.agent.create({
      data: {
        hospitalId,
        userId: user.id,
        status: 'ACTIVE',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            mobile: true,
            status: true,
          },
        },
      },
    });

    return agent;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'AGENT_CREATED',
    entityType: 'agent',
    entityId: result.id,
    req,
  });

  res.status(201).json({ success: true, data: result });
}

async function listAgents(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const agents = await prisma.agent.findMany({
    where: { hospitalId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          mobile: true,
          status: true,
          lastLoginAt: true,
        },
      },
    },
  });

  res.json({ success: true, data: agents });
}

async function updateAgent(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const agent = await prisma.agent.findUnique({
    where: { id: req.params.id },
    include: { user: true },
  });
  if (!agent || agent.hospitalId !== hospitalId) {
    throw new AppError('Agent not found', 404, 'NOT_FOUND');
  }

  const updatedUser = await prisma.user.update({
    where: { id: agent.userId },
    data: {
      name: req.body.name ?? agent.user.name,
      email: req.body.email ?? agent.user.email,
      mobile: req.body.mobile === undefined ? agent.user.mobile : req.body.mobile || null,
    },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      mobile: true,
      status: true,
    },
  });

  res.json({ success: true, data: { ...agent, user: updatedUser } });
}

async function updateAgentStatus(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const agent = await prisma.agent.findUnique({ where: { id: req.params.id } });
  if (!agent || agent.hospitalId !== hospitalId) {
    throw new AppError('Agent not found', 404, 'NOT_FOUND');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const a = await tx.agent.update({
      where: { id: agent.id },
      data: { status: req.body.status },
    });
    await tx.user.update({
      where: { id: agent.userId },
      data: { status: req.body.status },
    });
    return a;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'AGENT_STATUS_CHANGED',
    entityType: 'agent',
    entityId: agent.id,
    req,
    metadata: { status: req.body.status },
  });

  res.json({ success: true, data: updated });
}

async function resetAgentPassword(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const agent = await prisma.agent.findUnique({ where: { id: req.params.id } });
  if (!agent || agent.hospitalId !== hospitalId) {
    throw new AppError('Agent not found', 404, 'NOT_FOUND');
  }

  const passwordHash = await hashPassword(req.body.password);
  await prisma.user.update({
    where: { id: agent.userId },
    data: { passwordHash },
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'AGENT_PASSWORD_RESET',
    entityType: 'agent',
    entityId: agent.id,
    req,
  });

  res.json({ success: true, message: 'Agent password reset successfully' });
}

async function createAgency(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const { name, email, mobile, username, password } = req.body;

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existingUser) {
    throw new AppError('Username or email already exists', 409, 'DUPLICATE');
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.$transaction(async (tx) => {
    let agency = await tx.agency.findFirst({ where: { name } });
    if (!agency) {
      agency = await tx.agency.create({
        data: {
          name,
          email,
          mobile: mobile || null,
          status: 'ACTIVE',
        },
      });
    }

    const link = await tx.hospitalAgency.findUnique({
      where: {
        hospitalId_agencyId: { hospitalId, agencyId: agency.id },
      },
    });
    if (!link) {
      await tx.hospitalAgency.create({
        data: { hospitalId, agencyId: agency.id },
      });
    }

    const existingAgencyUser = await tx.user.findFirst({
      where: { agencyId: agency.id, role: 'AGENCY' },
    });
    if (!existingAgencyUser) {
      await tx.user.create({
        data: {
          agencyId: agency.id,
          name,
          username,
          email,
          mobile: mobile || null,
          passwordHash,
          role: 'AGENCY',
          status: 'ACTIVE',
        },
      });
    }

    return agency;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'AGENCY_CREATED',
    entityType: 'agency',
    entityId: result.id,
    req,
  });

  res.status(201).json({ success: true, data: result });
}

async function listAgencies(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const links = await prisma.hospitalAgency.findMany({
    where: { hospitalId },
    include: {
      agency: {
        include: {
          _count: { select: { workers: true } },
          users: {
            where: { role: 'AGENCY' },
            select: { id: true, username: true, email: true, status: true },
            take: 1,
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: links.map((l) => l.agency),
  });
}

async function updateAgency(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const link = await prisma.hospitalAgency.findFirst({
    where: { hospitalId, agencyId: req.params.id },
  });
  if (!link) {
    throw new AppError('Agency not found for this hospital', 404, 'NOT_FOUND');
  }

  const updated = await prisma.agency.update({
    where: { id: req.params.id },
    data: {
      name: req.body.name,
      email: req.body.email,
      mobile: req.body.mobile === undefined ? undefined : req.body.mobile || null,
    },
  });

  res.json({ success: true, data: updated });
}

async function createWorker(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const { workerName, passportNumber, agencyId, notes } = req.body;

  if (!isValidPassportFormat(passportNumber)) {
    throw new AppError('Invalid passport number format', 400, 'INVALID_PASSPORT');
  }

  const link = await prisma.hospitalAgency.findUnique({
    where: { hospitalId_agencyId: { hospitalId, agencyId } },
  });
  if (!link) {
    throw new AppError('Agency is not associated with this hospital', 400, 'INVALID_AGENCY');
  }

  const passportHash = hashPassport(passportNumber);
  const duplicate = await prisma.worker.findUnique({
    where: {
      hospitalId_passportNumberHash: {
        hospitalId,
        passportNumberHash: passportHash,
      },
    },
  });
  if (duplicate) {
    throw new AppError('Worker with this passport is already registered at this hospital', 409, 'DUPLICATE_WORKER');
  }

  const worker = await prisma.$transaction(async (tx) => {
    const created = await tx.worker.create({
      data: {
        hospitalId,
        agencyId,
        workerName: workerName.trim(),
        passportNumberEncrypted: encryptPassport(passportNumber),
        passportNumberHash: passportHash,
        passportLast4: last4(passportNumber),
        notes: notes || null,
        registeredById: req.user.id,
      },
      include: {
        agency: { select: { id: true, name: true } },
      },
    });

    await tx.medicalReport.create({
      data: {
        workerId: created.id,
        hospitalId,
        agencyId,
        status: 'PENDING',
        uploadedById: req.user.id,
      },
    });

    return created;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'WORKER_REGISTERED',
    entityType: 'worker',
    entityId: worker.id,
    req,
  });

  res.status(201).json({ success: true, data: serializeWorker(worker) });
}

async function listWorkers(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const where = { hospitalId };
  if (req.query.agencyId) where.agencyId = String(req.query.agencyId);

  const [items, total] = await Promise.all([
    prisma.worker.findMany({
      where,
      skip,
      take: limit,
      orderBy: { registrationDate: 'desc' },
      include: {
        agency: { select: { id: true, name: true } },
        reports: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    }),
    prisma.worker.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      items: items.map((w) => serializeWorker(w)),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
}

async function searchWorkers(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const q = String(req.query.q || '').trim();
  if (!q) {
    throw new AppError('Search query is required', 400, 'VALIDATION_ERROR');
  }

  const where = { hospitalId };
  if (isValidPassportFormat(q) || /^[A-Za-z0-9]{6,12}$/.test(normalizePassport(q))) {
    where.passportNumberHash = hashPassport(q);
  } else {
    where.workerName = { contains: q };
  }

  const workers = await prisma.worker.findMany({
    where,
    take: 50,
    orderBy: { registrationDate: 'desc' },
    include: {
      agency: { select: { id: true, name: true } },
      reports: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  res.json({
    success: true,
    data: workers.map((w) => serializeWorker(w)),
  });
}

async function getWorker(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const worker = await prisma.worker.findUnique({
    where: { id: req.params.id },
    include: {
      agency: { select: { id: true, name: true } },
      reports: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!worker) {
    throw new AppError('Worker not found', 404, 'NOT_FOUND');
  }
  assertHospitalOwns(worker.hospitalId, req.user);

  res.json({
    success: true,
    data: serializeWorker(worker, { revealPassport: true }),
  });
}

async function updateWorker(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const worker = await prisma.worker.findUnique({ where: { id: req.params.id } });
  if (!worker || worker.hospitalId !== hospitalId) {
    throw new AppError('Worker not found', 404, 'NOT_FOUND');
  }

  if (req.body.agencyId) {
    const link = await prisma.hospitalAgency.findUnique({
      where: {
        hospitalId_agencyId: { hospitalId, agencyId: req.body.agencyId },
      },
    });
    if (!link) {
      throw new AppError('Agency is not associated with this hospital', 400, 'INVALID_AGENCY');
    }
  }

  const updated = await prisma.worker.update({
    where: { id: worker.id },
    data: {
      workerName: req.body.workerName ?? worker.workerName,
      agencyId: req.body.agencyId ?? worker.agencyId,
      notes: req.body.notes === undefined ? worker.notes : req.body.notes || null,
    },
    include: {
      agency: { select: { id: true, name: true } },
      reports: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  res.json({ success: true, data: serializeWorker(updated) });
}

async function uploadReport(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const worker = await prisma.worker.findUnique({ where: { id: req.params.id } });
  if (!worker || worker.hospitalId !== hospitalId) {
    throw new AppError('Worker not found', 404, 'NOT_FOUND');
  }

  const stored = await storePdf(req.file);
  const status = req.body.status || 'UPLOADED';
  const details = req.body.details || null;

  const latest = await prisma.medicalReport.findFirst({
    where: { workerId: worker.id },
    orderBy: { version: 'desc' },
  });

  const report = await prisma.$transaction(async (tx) => {
    const created = await tx.medicalReport.create({
      data: {
        workerId: worker.id,
        hospitalId,
        agencyId: worker.agencyId,
        fileStorageKey: stored.storageKey,
        originalFilename: stored.originalFilename,
        fileSize: stored.fileSize,
        mimeType: stored.mimeType,
        status,
        details,
        uploadedById: req.user.id,
        uploadedAt: new Date(),
        version: (latest?.version || 0) + 1,
      },
    });

    await tx.reportStatusHistory.create({
      data: {
        reportId: created.id,
        previousStatus: latest?.status || 'PENDING',
        newStatus: status,
        remarks: 'Report uploaded',
        updatedById: req.user.id,
      },
    });

    return created;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'REPORT_UPLOADED',
    entityType: 'medical_report',
    entityId: report.id,
    req,
  });

  res.status(201).json({ success: true, data: report });
}

async function listWorkerReports(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const worker = await prisma.worker.findUnique({ where: { id: req.params.id } });
  if (!worker || worker.hospitalId !== hospitalId) {
    throw new AppError('Worker not found', 404, 'NOT_FOUND');
  }

  const reports = await prisma.medicalReport.findMany({
    where: { workerId: worker.id, hospitalId },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: reports });
}

async function listReports(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const where = { hospitalId };
  if (req.query.status) where.status = String(req.query.status);

  const [items, total] = await Promise.all([
    prisma.medicalReport.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        worker: { select: { id: true, workerName: true, passportLast4: true } },
        agency: { select: { id: true, name: true } },
      },
    }),
    prisma.medicalReport.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
}

async function getReport(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({
    where: { id: req.params.id },
    include: {
      worker: true,
      agency: { select: { id: true, name: true } },
      statusHistory: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!report || report.hospitalId !== hospitalId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }

  res.json({
    success: true,
    data: {
      ...report,
      worker: serializeWorker(report.worker, { revealPassport: true }),
    },
  });
}

async function updateReportStatus(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({ where: { id: req.params.id } });
  if (!report || report.hospitalId !== hospitalId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }

  const previousStatus = report.status;
  const updated = await prisma.$transaction(async (tx) => {
    const r = await tx.medicalReport.update({
      where: { id: report.id },
      data: {
        status: req.body.status,
        details: req.body.details === undefined ? report.details : req.body.details || null,
      },
    });

    await tx.reportStatusHistory.create({
      data: {
        reportId: report.id,
        previousStatus,
        newStatus: req.body.status,
        remarks: req.body.remarks || null,
        updatedById: req.user.id,
      },
    });

    return r;
  });

  await writeAuditLog({
    userId: req.user.id,
    action: 'REPORT_STATUS_CHANGED',
    entityType: 'medical_report',
    entityId: report.id,
    req,
    metadata: { previousStatus, newStatus: req.body.status },
  });

  res.json({ success: true, data: updated });
}

async function downloadReport(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({ where: { id: req.params.id } });
  if (!report || report.hospitalId !== hospitalId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }
  if (!report.fileStorageKey) {
    throw new AppError('No PDF uploaded for this report', 404, 'FILE_NOT_FOUND');
  }

  await writeAuditLog({
    userId: req.user.id,
    action: 'REPORT_DOWNLOADED',
    entityType: 'medical_report',
    entityId: report.id,
    req,
  });

  const stream = await readPdfStream(report.fileStorageKey);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${report.originalFilename || 'medical-report.pdf'}"`
  );
  stream.pipe(res);
}

async function reportHistory(req, res) {
  const hospitalId = hospitalIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({ where: { id: req.params.id } });
  if (!report || report.hospitalId !== hospitalId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }

  const history = await prisma.reportStatusHistory.findMany({
    where: { reportId: report.id },
    orderBy: { createdAt: 'desc' },
    include: {
      updatedBy: { select: { id: true, name: true, username: true } },
    },
  });

  res.json({ success: true, data: history });
}

module.exports = {
  dashboard,
  createAgent,
  listAgents,
  updateAgent,
  updateAgentStatus,
  resetAgentPassword,
  createAgency,
  listAgencies,
  updateAgency,
  createWorker,
  listWorkers,
  searchWorkers,
  getWorker,
  updateWorker,
  uploadReport,
  listWorkerReports,
  listReports,
  getReport,
  updateReportStatus,
  downloadReport,
  reportHistory,
};
