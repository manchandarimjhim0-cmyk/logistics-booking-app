
import { Router } from 'express';
import { getDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

function getBookingAccess(bookingId, user) {
  const db = getDb();

  const booking = db.prepare(`
    SELECT id, shipper_id, trucker_id, status
    FROM bookings
    WHERE id = ?
  `).get(bookingId);

  if (!booking) return { error: 'Booking not found.', status: 404 };

  const allowed =
    user.role === 'admin' ||
    booking.shipper_id === user.id ||
    booking.trucker_id === user.id;

  if (!allowed) {
    return { error: 'You are not allowed to access this booking.', status: 403 };
  }

  return { booking };
}

// Trucker shares current GPS location.
router.post('/:bookingId/location', (req, res) => {
  const bookingId = Number(req.params.bookingId);
  const { latitude, longitude, accuracy } = req.body;
  const user = req.user;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return res.status(400).json({ error: 'Invalid booking ID.' });
  }

  if (user.role !== 'trucker') {
    return res.status(403).json({ error: 'Only truckers can share GPS location.' });
  }

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  }

  const db = getDb();
  const booking = db.prepare(`
    SELECT id, trucker_id, status
    FROM bookings
    WHERE id = ?
  `).get(bookingId);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  if (booking.trucker_id !== user.id) {
    return res.status(403).json({ error: 'This booking is not assigned to you.' });
  }

  if (!['accepted', 'in_transit'].includes(booking.status)) {
    return res.status(400).json({ error: 'GPS sharing is unavailable for this booking status.' });
  }

  db.prepare(`
    INSERT INTO gps_locations
      (booking_id, trucker_id, latitude, longitude, accuracy, is_sharing)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(
    bookingId,
    user.id,
    latitude,
    longitude,
    Number.isFinite(accuracy) ? accuracy : null
  );

  return res.status(201).json({
    ok: true,
    message: 'Location updated.',
  });
});

// Shipper, assigned trucker or admin can view latest location.
router.get('/:bookingId/location', (req, res) => {
  const bookingId = Number(req.params.bookingId);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return res.status(400).json({ error: 'Invalid booking ID.' });
  }

  const access = getBookingAccess(bookingId, req.user);

  if (access.error) {
    return res.status(access.status).json({ error: access.error });
  }

  const location = getDb().prepare(`
    SELECT latitude, longitude, accuracy, is_sharing, created_at
    FROM gps_locations
    WHERE booking_id = ?
    ORDER BY id DESC
    LIMIT 1
  `).get(bookingId);

  return res.json({
    location: location || null,
  });
});

// Assigned trucker stops sharing their location.
router.post('/:bookingId/stop-sharing', (req, res) => {
  const bookingId = Number(req.params.bookingId);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return res.status(400).json({ error: 'Invalid booking ID.' });
  }

  if (req.user.role !== 'trucker') {
    return res.status(403).json({ error: 'Only truckers can stop GPS sharing.' });
  }

  const db = getDb();

  const booking = db.prepare(`
    SELECT id, trucker_id
    FROM bookings
    WHERE id = ?
  `).get(bookingId);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  if (booking.trucker_id !== req.user.id) {
    return res.status(403).json({ error: 'This booking is not assigned to you.' });
  }

  db.prepare(`
    UPDATE gps_locations
    SET is_sharing = 0
    WHERE id = (
      SELECT id FROM gps_locations
      WHERE booking_id = ? AND trucker_id = ?
      ORDER BY id DESC
      LIMIT 1
    )
  `).run(bookingId, req.user.id);

  return res.json({ ok: true, message: 'GPS sharing stopped.' });
});

export default router;
