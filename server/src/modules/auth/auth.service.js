const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./user.model');
const { env } = require('../../config/env');
const AppError = require('../../shared/errors/AppError');

const BCRYPT_SALT_ROUNDS = 10;

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function signup({ email, password, name }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();

  if (existing) {
    throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // Public signup always assigns 'fan'; never accept role from client input.
  const user = await User.create({
    email: normalizedEmail,
    passwordHash,
    name: name.trim(),
    role: 'fan',
  });

  const token = signAuthToken(user);
  return {
    token,
    user: user.toSafeObject(),
  };
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const token = signAuthToken(user);
  return {
    token,
    user: user.toSafeObject(),
  };
}

const DEMO_GUEST_EMAIL = 'guest@krikbuzz.live';
const DEMO_GUEST_PASSWORD = 'GuestUser123!';
const DEMO_GUEST_NAME = 'Guest Fan';

async function ensureDemoFanUser() {
  const existing = await User.findOne({ email: DEMO_GUEST_EMAIL }).lean();
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(DEMO_GUEST_PASSWORD, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    email: DEMO_GUEST_EMAIL,
    passwordHash,
    name: DEMO_GUEST_NAME,
    role: 'fan',
  });
  return user.toSafeObject();
}

module.exports = { signup, login, signAuthToken, ensureDemoFanUser };

