const { AppError } = require('../utils/errors');

function notFoundHandler(_req, _res, next) {
  next(new AppError('Route not found', 404, 'NOT_FOUND'));
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    err.isOperational || statusCode < 500
      ? err.message
      : 'An unexpected error occurred';

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

module.exports = { notFoundHandler, errorHandler };
