const authService = require('./auth.service');
const { signupSchema, loginSchema } = require('./auth.validation');
const AppError = require('../../shared/errors/AppError');

function parseBody(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(firstIssue?.message || 'Validation failed', 400, 'VALIDATION_ERROR');
  }
  return result.data;
}

async function signup(req, res, next) {
  try {
    const input = parseBody(signupSchema, req.body);
    const result = await authService.signup(input);
    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000) {
      return next(new AppError('Email is already registered', 409, 'EMAIL_EXISTS'));
    }
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const input = parseBody(loginSchema, req.body);
    const result = await authService.login(input);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login };

