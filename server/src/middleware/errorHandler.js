const { env } = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Route not found',
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error('[Error]', err.message);
  }

  const message =
    env.isProduction && isServerError ? 'Internal server error' : err.message || 'Unexpected error';

  res.status(statusCode).json({
    error: message,
  });
}

module.exports = { notFoundHandler, errorHandler };

