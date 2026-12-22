import express from 'express';
import { getDb } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { sanitizeUserRow } from '../utils/validators.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/overview', (_req, res) => {
  const db = getDb();

  const userCounts = db
    .prepare(
      `SELECT role, COUNT(*) AS count
       FROM users
       GROUP BY role`
    )
    .all();

  const bookingCounts = db
    .prepare(
      `SELECT status, COUNT(*) AS count
       FROM bookings
       GROUP BY status`
    )
    .all();

  const usersByRole = { admin: 0, shipper: 0, trucker: 0 };
  for (const row of userCounts) {
    usersByRole[row.role] = row.count;
  }

  const bookingsByStatus = {
    pending: 0,
    accepted: 0,
    in_transit: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const row of bookingCounts) {
    bookingsByStatus[row.status] = row.count;
  }

  const totalUsers = usersByRole.admin + usersByRole.shipper + usersByRole.trucker;
  const totalBookings = Object.values(bookingsByStatus).reduce((sum, val) => sum + val, 0);

  return res.json({
    overview: {
      totalUsers,
      usersByRole,
      totalBookings,
      bookingsByStatus,
    },
  });
});

router.get('/users', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM users ORDER BY id DESC').all();
  return res.json({ users: rows.map(sanitizeUserRow) });
});

router.patch('/users/:id/status', (req, res) => {
  const targetId = Number(req.params.id);
  const { isActive } = req.body || {};

  if (!Number.isInteger(targetId) || targetId <= 0) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ error: 'isActive boolean is required.' });
  }
  if (targetId === req.user.id && !isActive) {
    return res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
  }

  const db = getDb();
  const result = db
    .prepare('UPDATE users SET is_active = ? WHERE id = ?')
    .run(isActive ? 1 : 0, targetId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  return res.json({ user: sanitizeUserRow(updated) });
});

export default router;
