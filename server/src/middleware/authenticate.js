const { prisma } = require('../config/database');
const { env } = require('../config/environment');
const { verifyAccessToken } = require('../utils/tokens');
const { AppError } = require('../utils/errors');
const { asyncHandler } = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.cookieName] || extractBearer(req);
  if (!token) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new AppError('Invalid or expired session', 401, 'UNAUTHORIZED');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: {
      hospital: true,
      agency: true,
      agentProfile: true,
    },
  });

  if (!user || user.status !== 'ACTIVE') {
    throw new AppError('Account is inactive or not found', 401, 'UNAUTHORIZED');
  }

  if (user.hospital && user.hospital.status !== 'ACTIVE' && user.role !== 'SUPER_ADMIN') {
    throw new AppError('Hospital account is inactive', 403, 'HOSPITAL_INACTIVE');
  }

  if (user.agency && user.agency.status !== 'ACTIVE' && user.role === 'AGENCY') {
    throw new AppError('Agency account is inactive', 403, 'AGENCY_INACTIVE');
  }

  req.user = user;
  next();
});

function extractBearer(req) {
  const header = req.get('authorization');
  if (!header) return null;
  const [type, value] = header.split(' ');
  return type === 'Bearer' ? value : null;
}

module.exports = { authenticate };
