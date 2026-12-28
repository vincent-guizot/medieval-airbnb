import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../common/contract/response.js';
import { ERROR_CODES, ROLES } from '../../constants/index.js';

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    username: user.username || user.email.split('@')[0],
    verified: Boolean(user.verified),
    suspended: Boolean(user.suspended),
    location: user.location || '',
    bio: user.bio || '',
    preference: user.preference || '',
    createdAt: user.createdAt,
  };
}

function parseDurationSeconds(spec, fallbackSeconds) {
  const match = /^(\d+)([smhd])$/i.exec(String(spec || '').trim());
  if (!match) return fallbackSeconds;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const mult = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
  return amount * mult;
}

export function createAuthService({ repo, env }) {
  const accessSeconds = parseDurationSeconds(env.JWT_ACCESS_EXPIRES_IN, 900);
  const refreshSeconds = parseDurationSeconds(env.JWT_REFRESH_EXPIRES_IN, 7 * 86400);

  async function issueTokens(user) {
    const accessToken = jwt.sign(
      { sub: user.id, role: user.role },
      env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: accessSeconds },
    );

    const refreshToken = jwt.sign(
      { sub: user.id, role: user.role, jti: crypto.randomUUID() },
      env.JWT_REFRESH_SECRET,
      { algorithm: 'HS256', expiresIn: refreshSeconds },
    );

    await repo.saveRefreshToken({
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshSeconds * 1000),
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: accessSeconds,
      user: sanitizeUser(user),
    };
  }

  async function registerUser({ name, email, password }) {
    const existing = await repo.findUserByEmail(email);
    if (existing) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'Email address is already registered');
    }

    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    const created = await repo.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: ROLES.MEMBER,
      passwordHash,
      verified: false,
      suspended: false,
    });

    return issueTokens(created);
  }

  async function loginUser({ email, password }) {
    const user = await repo.findUserByEmail(email);
    if (!user) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid email or password');
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid email or password');
    }

    if (user.suspended) {
      throw new AppError(403, ERROR_CODES.ACCOUNT_SUSPENDED, 'This account is suspended');
    }

    return issueTokens(user);
  }

  async function refreshSession({ refreshToken }) {
    let payload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid or expired refresh token');
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const record = await repo.findRefreshToken(tokenHash);
    if (!record || record.revokedAt || Date.parse(record.expiresAt) <= Date.now()) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Refresh token is revoked or expired');
    }

    const user = await repo.findUserById(payload.sub);
    if (!user) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Account not found');
    }
    if (user.suspended) {
      await repo.revokeAllUserRefreshTokens(user.id);
      throw new AppError(403, ERROR_CODES.ACCOUNT_SUSPENDED, 'This account is suspended');
    }

    await repo.revokeRefreshToken(tokenHash);
    return issueTokens(user);
  }

  async function logoutSession({ refreshToken }) {
    if (refreshToken) {
      await repo.revokeRefreshToken(hashRefreshToken(refreshToken));
    }
    return { loggedOut: true };
  }

  async function getCurrentUser(userId) {
    const user = await repo.findUserById(userId);
    if (!user) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'User not found');
    }
    return sanitizeUser(user);
  }

  return {
    registerUser,
    loginUser,
    refreshSession,
    logoutSession,
    getCurrentUser,
    sanitizeUser,
  };
}
