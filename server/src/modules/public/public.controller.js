const { prisma } = require('../../config/database');
const { AppError } = require('../../utils/errors');
const {
  hashPassport,
  decryptPassport,
  maskPassport,
  isValidPassportFormat,
  normalizePassport,
} = require('../../utils/passportCrypto');
const { generateOpaqueToken, hashToken } = require('../../utils/tokens');
const { readPdfStream } = require('../../services/fileStorage');
const { writeAuditLog } = require('../../services/auditService');

function namesMatch(a, b) {
  return String(a || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ') ===
    String(b || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
}

async function searchReport(req, res) {
  const { passportNumber, workerName } = req.body;

  if (!isValidPassportFormat(passportNumber)) {
    // Generic response to reduce enumeration
    return res.json({
      success: true,
      data: { found: false, message: 'No matching authorized report found.' },
    });
  }

  const workers = await prisma.worker.findMany({
    where: { passportNumberHash: hashPassport(passportNumber) },
    include: {
      reports: {
        where: { status: { not: 'PENDING' } },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      hospital: { select: { name: true } },
      agency: { select: { name: true } },
    },
  });

  const match = workers.find((w) => namesMatch(w.workerName, workerName) && w.reports.length > 0);

  if (!match) {
    await writeAuditLog({
      action: 'PUBLIC_REPORT_SEARCH_MISS',
      req,
      metadata: { passportLast4: normalizePassport(passportNumber).slice(-4) },
    });
    return res.json({
      success: true,
      data: { found: false, message: 'No matching authorized report found.' },
    });
  }

  const report = match.reports[0];
  const accessToken = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.publicReportAccessToken.create({
    data: {
      reportId: report.id,
      tokenHash: hashToken(accessToken),
      expiresAt,
    },
  });

  await writeAuditLog({
    action: 'PUBLIC_REPORT_SEARCH_HIT',
    entityType: 'medical_report',
    entityId: report.id,
    req,
  });

  res.json({
    success: true,
    data: {
      found: true,
      accessToken,
      expiresAt,
      summary: {
        workerName: match.workerName,
        passportNumber: maskPassport(decryptPassport(match.passportNumberEncrypted)),
        hospitalName: match.hospital.name,
        agencyName: match.agency.name,
        status: report.status,
        uploadedAt: report.uploadedAt,
        hasPdf: Boolean(report.fileStorageKey),
      },
    },
  });
}

async function verifyAndGet(req, res) {
  const { passportNumber, workerName } = req.body;
  // Re-run search semantics and issue token
  req.body = { passportNumber, workerName };
  return searchReport(req, res);
}

async function getByToken(req, res) {
  const raw = req.params.token;
  const record = await prisma.publicReportAccessToken.findFirst({
    where: {
      tokenHash: hashToken(raw),
      expiresAt: { gt: new Date() },
    },
    include: {
      report: {
        include: {
          worker: true,
          hospital: { select: { name: true } },
          agency: { select: { name: true } },
        },
      },
    },
  });

  if (!record) {
    throw new AppError('Invalid or expired access token', 401, 'INVALID_TOKEN');
  }

  const report = record.report;
  const passport = decryptPassport(report.worker.passportNumberEncrypted);

  res.json({
    success: true,
    data: {
      workerName: report.worker.workerName,
      passportNumber: maskPassport(passport),
      hospitalName: report.hospital.name,
      agencyName: report.agency.name,
      status: report.status,
      details: report.details,
      uploadedAt: report.uploadedAt,
      hasPdf: Boolean(report.fileStorageKey),
      reportId: report.id,
      token: raw,
    },
  });
}

async function downloadByToken(req, res) {
  const raw = req.params.token;
  const record = await prisma.publicReportAccessToken.findFirst({
    where: {
      tokenHash: hashToken(raw),
      expiresAt: { gt: new Date() },
    },
    include: { report: true },
  });

  if (!record || !record.report.fileStorageKey) {
    throw new AppError('Invalid token or report unavailable', 401, 'INVALID_TOKEN');
  }

  await prisma.publicReportAccessToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  await writeAuditLog({
    action: 'PUBLIC_REPORT_DOWNLOADED',
    entityType: 'medical_report',
    entityId: record.report.id,
    req,
  });

  const stream = await readPdfStream(record.report.fileStorageKey);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${record.report.originalFilename || 'medical-report.pdf'}"`
  );
  stream.pipe(res);
}

module.exports = {
  searchReport,
  verifyAndGet,
  getByToken,
  downloadByToken,
};
