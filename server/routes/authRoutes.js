
import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import {
  isValidEmail,
  isValidIndianMobile,
  normalizeEmail,
  normalizeIndianPhone,
  sanitizeUserRow,
  PUBLIC_ROLES,
  VALID_ROLES,
} from '../utils/validators.js';

const router = express.Router();

router.post('/signup', (req, res) => {
  const {
    fullName = '',
    email = '',
    mobile = '',
    password = '',
    role = 'shipper',
    companyName = '',
    vehicleNumber = '',
    vehicleType = '',
  } = req.body || {};

  const trimmedName = String(fullName).trim();
  const normalizedEmail = normalizeEmail(email);
  const normalizedMobile = normalizeIndianPhone(mobile);
  const rawRole = String(role).trim().toLowerCase();
  const rawPassword = String(password);

  if (trimmedName.length < 2) {
    return res.status(400).json({
      error: 'Full name must be at least 2 characters.',
    });
  }

  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({
      error: 'Please enter a valid email address.',
    });
  }

  if (!isValidIndianMobile(normalizedMobile)) {
    return res.status(400).json({
      error: 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    });
  }

  if (rawPassword.length < 8) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters.',
    });
  }

  if (Buffer.byteLength(rawPassword, 'utf8') > 72) {
    return res.status(400).json({
      error: 'Password must not exceed 72 bytes.',
    });
  }

  if (!PUBLIC_ROLES.includes(rawRole)) {
    return res.status(403).json({
      error: 'Public registration is available only for Shipper and Trucker accounts.',
    });
  }

  if (rawRole === 'trucker' && !String(vehicleNumber).trim()) {
    return res.status(400).json({
      error: 'Vehicle registration number is required for Truckers.',
    });
  }

  const db = getDb();

  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (existing) {
    return res.status(409).json({
      error: 'An account with this email already exists.',
    });
  }

  const passwordHash = bcrypt.hashSync(rawPassword, 10);

  const result = db
    .prepare(
      `INSERT INTO users (
        full_name, email, mobile, password_hash, role,
        company_name, vehicle_number, vehicle_type, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      trimmedName,
      normalizedEmail,
      normalizedMobile,
      passwordHash,
      rawRole,
      String(companyName).trim(),
      String(vehicleNumber).trim().toUpperCase(),
      String(vehicleType).trim()
    );

  const createdRow = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  const user = sanitizeUserRow(createdRow);
  const token = signAuthToken(user);

  return res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const {
    email = '',
    password = '',
    role = '',
  } = req.body || {};

  const normalizedEmail = normalizeEmail(email);
  const requestedRole = String(role).trim().toLowerCase();

  if (!isValidEmail(normalizedEmail) || !String(password)) {
    return res.status(400).json({
      error: 'Email and password are required.',
    });
  }

  if (requestedRole && !VALID_ROLES.includes(requestedRole)) {
    return res.status(400).json({
      error: 'Invalid role selected.',
    });
  }

  const db = getDb();

  const userRow = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (!userRow || !bcrypt.compareSync(String(password), userRow.password_hash)) {
    return res.status(401).json({
      error: 'Invalid email or password.',
    });
  }

  if (!userRow.is_active) {
    return res.status(403).json({
      error: 'This account has been deactivated. Contact an administrator.',
    });
  }

  if (requestedRole && userRow.role !== requestedRole) {
    return res.status(403).json({
      error: `This email is registered as a ${userRow.role}. Please select the ${userRow.role} role to sign in.`,
    });
  }

  const user = sanitizeUserRow(userRow);
  const token = signAuthToken(user);

  return res.json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
