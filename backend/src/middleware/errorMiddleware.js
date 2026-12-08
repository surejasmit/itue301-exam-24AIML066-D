const env = require('../config/env');

function mapDatabaseError(err) {
  switch (err.code) {
    case '22P02':
      return { statusCode: 400, message: 'Invalid input syntax for database query.' };
    case '23505':
      return { statusCode: 409, message: 'Duplicate resource conflict.' };
    case '23503':
      return { statusCode: 400, message: 'Referenced resource does not exist.' };
    case '42P01':
      return {
        statusCode: 500,
        message: 'Database table does not exist. Run "npm run db:init" in backend.',
      };
    default:
      return null;
  }
}

function errorMiddleware(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  const details = err.details || null;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON in request body.';
  } else if (err.code) {
    const mapped = mapDatabaseError(err);
    if (mapped) {
      statusCode = mapped.statusCode;
      message = mapped.message;
    }
  }

  if (statusCode >= 500) {
    console.error('[Error]', err);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.errors = details;
  }

  if (env.nodeEnv === 'development' && statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorMiddleware;
