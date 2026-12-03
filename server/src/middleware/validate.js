const { AppError } = require('../utils/errors');

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(', ');
      return next(new AppError(message || 'Validation failed', 400, 'VALIDATION_ERROR'));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { validate };
