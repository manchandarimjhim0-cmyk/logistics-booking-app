
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';
import { sanitizeUserRow } from '../utils/validators.js';

const DEV_FALLBACK_SECRET =
  'dev-only-sqlite-logistics-jwt-secret-change-in-prod';

export function getJwtSecret() {
  const configuredSecret = process.env.JWT_SECRET?.trim();

  if (process.env.NODE_ENV === 'production') {
    if (!configuredSecret || configuredSecret.length < 32) {
      throw new Error(
        'JWT_SECRET must be configured with at least 32 characters in production.'
      );
    }

    return configuredSecret;
  }

  return configuredSecret || DEV_FALLBACK_SECRET;
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required.',
    });
  }

  const token = authHeader.slice(7).trim();

  let decoded;

  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.NotBeforeError
    ) {
      return res.status(401).json({
        error: 'Invalid or expired session. Please log in again.',
      });
    }

    return next(error);
  }

  try {
    const db = getDb();

    const userRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(decoded.sub);

    if (!userRow) {
      return res.status(401).json({
        error: 'User account not found.',
      });
    }

    if (!userRow.is_active) {
      return res.status(403).json({
        error: 'This account has been deactivated by an admin.',
      });
    }

    req.user = sanitizeUserRow(userRow);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
      });
    }

    return next();
  };
}
