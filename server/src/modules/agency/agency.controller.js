const { prisma } = require('../../config/database');
const { AppError } = require('../../utils/errors');
const {
  decryptPassport,
  maskPassport,
  hashPassport,
  isValidPassportFormat,
  normalizePassport,
} = require('../../utils/passportCrypto');
const { readPdfStream } = require('../../services/fileStorage');
const { writeAuditLog } = require('../../services/auditService');

function agencyIdOf(user) {
  if (!user.agencyId) {
    throw new AppError('Agency context required', 403, 'FORBIDDEN');
  }
  return user.agencyId;
}

function serializeWorker(worker) {
  const passport = decryptPassport(worker.passportNumberEncrypted);
  return {
    id: worker.id,
    workerName: worker.workerName,
    passportNumber: maskPassport(passport),
    passportLast4: worker.passportLast4,
    registrationDate: worker.registrationDate,
    hospital: worker.hospital
      ? { id: worker.hospital.id, name: worker.hospital.name }
      : undefined,
    latestReport: worker.reports?.[0] || null,
    reports: worker.reports,
  };
}

async function dashboard(req, res) {
  const agencyId = agencyIdOf(req.user);
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalRegistered,
    totalFit,
    totalUnfit,
    totalFailedUp,
    todayRegistrations,
    todayFit,
    todayUnfit,
    todayFailed,
    latestWorkers,
    latestReportUpdates,
  ] = await Promise.all([
    prisma.worker.count({ where: { agencyId } }),
    prisma.medicalReport.count({ where: { agencyId, status: 'FIT' } }),
    prisma.medicalReport.count({ where: { agencyId, status: 'UNFIT' } }),
    prisma.medicalReport.count({ where: { agencyId, status: 'FAILED_UP' } }),
    prisma.worker.count({ where: { agencyId, registrationDate: { gte: startOfDay } } }),
    prisma.medicalReport.count({
      where: { agencyId, status: 'FIT', updatedAt: { gte: startOfDay } },
    }),
    prisma.medicalReport.count({
      where: { agencyId, status: 'UNFIT', updatedAt: { gte: startOfDay } },
    }),
    prisma.medicalReport.count({
      where: { agencyId, status: 'FAILED_UP', updatedAt: { gte: startOfDay } },
    }),
    prisma.worker.findMany({
      where: { agencyId },
      orderBy: { registrationDate: 'desc' },
      take: 10,
      include: {
        hospital: { select: { id: true, name: true } },
        reports: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    }),
    prisma.medicalReport.findMany({
      where: { agencyId },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      include: {
        worker: { select: { id: true, workerName: true, passportLast4: true } },
        hospital: { select: { id: true, name: true } },
      },
    }),
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        totalRegistered,
        totalFit,
        totalUnfit,
        totalFailedUp,
      },
      live: {
        todayRegistrations,
        todayFit,
        todayUnfit,
        todayFailed,
      },
      latestWorkers: latestWorkers.map((w) => serializeWorker(w)),
      latestReportUpdates,
    },
  });
}

async function searchWorkers(req, res) {
  const agencyId = agencyIdOf(req.user);
  const q = String(req.query.q || '').trim();
  if (!q) {
    throw new AppError('Search query is required', 400, 'VALIDATION_ERROR');
  }

  const where = { agencyId };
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
      hospital: { select: { id: true, name: true } },
      reports: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  res.json({ success: true, data: workers.map((w) => serializeWorker(w)) });
}

async function getWorker(req, res) {
  const agencyId = agencyIdOf(req.user);
  const worker = await prisma.worker.findUnique({
    where: { id: req.params.id },
    include: {
      hospital: { select: { id: true, name: true } },
      reports: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!worker || worker.agencyId !== agencyId) {
    throw new AppError('Worker not found', 404, 'NOT_FOUND');
  }

  res.json({ success: true, data: serializeWorker(worker) });
}

async function listReports(req, res) {
  const agencyId = agencyIdOf(req.user);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const where = { agencyId };
  if (req.query.status) where.status = String(req.query.status);

  const [items, total] = await Promise.all([
    prisma.medicalReport.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
      include: {
        worker: { select: { id: true, workerName: true, passportLast4: true } },
        hospital: { select: { id: true, name: true } },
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
  const agencyId = agencyIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({
    where: { id: req.params.id },
    include: {
      worker: true,
      hospital: { select: { id: true, name: true } },
      statusHistory: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          previousStatus: true,
          newStatus: true,
          remarks: true,
          createdAt: true,
        },
      },
    },
  });

  if (!report || report.agencyId !== agencyId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }

  res.json({
    success: true,
    data: {
      ...report,
      worker: serializeWorker({ ...report.worker, reports: [] }),
    },
  });
}

async function downloadReport(req, res) {
  const agencyId = agencyIdOf(req.user);
  const report = await prisma.medicalReport.findUnique({ where: { id: req.params.id } });
  if (!report || report.agencyId !== agencyId) {
    throw new AppError('Report not found', 404, 'NOT_FOUND');
  }
  if (!report.fileStorageKey) {
    throw new AppError('No PDF available', 404, 'FILE_NOT_FOUND');
  }

  await writeAuditLog({
    userId: req.user.id,
    action: 'AGENCY_REPORT_DOWNLOADED',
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

module.exports = {
  dashboard,
  searchWorkers,
  getWorker,
  listReports,
  getReport,
  downloadReport,
};
