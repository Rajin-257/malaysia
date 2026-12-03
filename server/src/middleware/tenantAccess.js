const { AppError } = require('../utils/errors');

function requireHospitalContext(req, _res, next) {
  if (!req.user?.hospitalId && req.user?.role !== 'SUPER_ADMIN') {
    return next(new AppError('Hospital context required', 403, 'FORBIDDEN'));
  }
  return next();
}

function requireAgencyContext(req, _res, next) {
  if (!req.user?.agencyId) {
    return next(new AppError('Agency context required', 403, 'FORBIDDEN'));
  }
  return next();
}

function assertHospitalOwns(resourceHospitalId, user) {
  if (user.role === 'SUPER_ADMIN') return;
  if (!user.hospitalId || user.hospitalId !== resourceHospitalId) {
    throw new AppError('Access denied for this hospital resource', 403, 'TENANT_DENIED');
  }
}

function assertAgencyOwns(resourceAgencyId, user) {
  if (user.role === 'SUPER_ADMIN') return;
  if (!user.agencyId || user.agencyId !== resourceAgencyId) {
    throw new AppError('Access denied for this agency resource', 403, 'TENANT_DENIED');
  }
}

module.exports = {
  requireHospitalContext,
  requireAgencyContext,
  assertHospitalOwns,
  assertAgencyOwns,
};
