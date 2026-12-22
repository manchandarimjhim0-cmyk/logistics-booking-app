
import express from 'express';
import { getDb } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  isValidIndianMobile,
  normalizeIndianPhone,
  VALID_BOOKING_STATUSES,
} from '../utils/validators.js';

const router = express.Router();

const BOOKING_SELECT = `
  SELECT
    b.id,
    b.shipper_id,
    b.trucker_id,
    b.source,
    b.destination,
    b.mobile,
    b.cargo_details,
    b.vehicle_type,
    b.status,
    b.created_at,
    b.updated_at,
    s.full_name AS shipper_name,
    s.company_name AS shipper_company,
    t.full_name AS trucker_name,
    t.mobile AS trucker_mobile,
    t.vehicle_number AS trucker_vehicle_number
  FROM bookings b
  JOIN users s ON s.id = b.shipper_id
  LEFT JOIN users t ON t.id = b.trucker_id
`;

function mapBookingRow(row) {
  return {
    id: row.id,
    shipperId: row.shipper_id,
    truckerId: row.trucker_id,
    source: row.source,
    destination: row.destination,
    mobile: row.mobile,
    cargoDetails: row.cargo_details,
    vehicleType: row.vehicle_type,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    shipperName: row.shipper_name,
    shipperCompany: row.shipper_company || '',
    truckerName: row.trucker_name || '',
    truckerMobile: row.trucker_mobile || '',
    truckerVehicleNumber: row.trucker_vehicle_number || '',
  };
}

// Create a notification for the shipper
function createShipperNotification(
  db,
  booking,
  title,
  message
) {
  db.prepare(`
    INSERT INTO notifications (
      user_id,
      booking_id,
      title,
      message
    )
    VALUES (?, ?, ?, ?)
  `).run(
    booking.shipper_id,
    booking.id,
    title,
    message
  );
}

// Get bookings
router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  let rows = [];

  if (req.user.role === 'admin') {
    rows = db.prepare(
      `${BOOKING_SELECT} ORDER BY b.id DESC`
    ).all();

  } else if (req.user.role === 'shipper') {
    rows = db.prepare(
      `${BOOKING_SELECT}
       WHERE b.shipper_id = ?
       ORDER BY b.id DESC`
    ).all(req.user.id);

  } else if (req.user.role === 'trucker') {
    rows = db.prepare(
      `${BOOKING_SELECT}
       WHERE (b.status = 'pending' AND b.trucker_id IS NULL)
       OR b.trucker_id = ?
       ORDER BY b.id DESC`
    ).all(req.user.id);
  }

  return res.json({
    bookings: rows.map(mapBookingRow),
  });
});

// Create booking
router.post(
  '/',
  requireAuth,
  requireRole('shipper', 'admin'),
  (req, res) => {
    const {
      source = '',
      destination = '',
      mobile = req.user.mobile,
      cargoDetails = '',
      vehicleType = '',
    } = req.body || {};

    const trimmedSource = String(source).trim();
    const trimmedDest = String(destination).trim();
    const normalizedMobile = normalizeIndianPhone(mobile);

    if (
      trimmedSource.length < 2 ||
      !/[a-zA-Z]/.test(trimmedSource)
    ) {
      return res.status(400).json({
        error: 'Please enter a valid pickup location.',
      });
    }

    if (
      trimmedDest.length < 2 ||
      !/[a-zA-Z]/.test(trimmedDest)
    ) {
      return res.status(400).json({
        error: 'Please enter a valid delivery location.',
      });
    }

    if (
      trimmedSource.toLowerCase() ===
      trimmedDest.toLowerCase()
    ) {
      return res.status(400).json({
        error: 'Destination location must differ from source location.',
      });
    }

    if (!isValidIndianMobile(normalizedMobile)) {
      return res.status(400).json({
        error: 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
      });
    }

    const db = getDb();

    const result = db.prepare(`
      INSERT INTO bookings (
        shipper_id,
        source,
        destination,
        mobile,
        cargo_details,
        vehicle_type,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, 'pending')
    `).run(
      req.user.id,
      trimmedSource,
      trimmedDest,
      normalizedMobile,
      String(cargoDetails).trim(),
      String(vehicleType).trim()
    );

    const created = db.prepare(
      `${BOOKING_SELECT} WHERE b.id = ?`
    ).get(result.lastInsertRowid);

    return res.status(201).json({
      booking: mapBookingRow(created),
    });
  }
);

// Trucker accepts a load
router.patch(
  '/:id/accept',
  requireAuth,
  requireRole('trucker'),
  (req, res) => {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        error: 'Invalid booking ID.',
      });
    }

    const db = getDb();

    const updateResult = db.prepare(`
      UPDATE bookings
      SET
        trucker_id = ?,
        status = 'accepted',
        updated_at = datetime('now')
      WHERE
        id = ?
        AND status = 'pending'
        AND trucker_id IS NULL
    `).run(req.user.id, bookingId);

    if (updateResult.changes === 0) {
      return res.status(409).json({
        error: 'This load is no longer available or has already been accepted.',
      });
    }

    const updated = db.prepare(
      `${BOOKING_SELECT} WHERE b.id = ?`
    ).get(bookingId);

    createShipperNotification(
      db,
      updated,
      'Load accepted',
      `${updated.trucker_name} accepted your load from ${updated.source} to ${updated.destination}.`
    );

    return res.json({
      booking: mapBookingRow(updated),
    });
  }
);

// Update booking status
router.patch('/:id/status', requireAuth, (req, res) => {
  const bookingId = Number(req.params.id);
  const nextStatus = String(
    req.body?.status || ''
  ).trim().toLowerCase();

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return res.status(400).json({
      error: 'Invalid booking ID.',
    });
  }

  if (!VALID_BOOKING_STATUSES.includes(nextStatus)) {
    return res.status(400).json({
      error: 'Invalid booking status.',
    });
  }

  const db = getDb();

  const existing = db.prepare(
    'SELECT * FROM bookings WHERE id = ?'
  ).get(bookingId);

  if (!existing) {
    return res.status(404).json({
      error: 'Booking not found.',
    });
  }

  if (req.user.role === 'shipper') {
    if (existing.shipper_id !== req.user.id) {
      return res.status(403).json({
        error: 'You can only update your own bookings.',
      });
    }

    if (
      existing.status !== 'pending' ||
      nextStatus !== 'cancelled'
    ) {
      return res.status(400).json({
        error: 'Shippers can only cancel pending bookings.',
      });
    }

  } else if (req.user.role === 'trucker') {
    if (existing.trucker_id !== req.user.id) {
      return res.status(403).json({
        error: 'You can only update trips assigned to you.',
      });
    }

    const allowedTruckerTransitions = {
      accepted: ['in_transit'],
      in_transit: ['delivered'],
    };

    const allowedNext =
      allowedTruckerTransitions[existing.status] || [];

    if (!allowedNext.includes(nextStatus)) {
      return res.status(400).json({
        error: `Cannot move trip from ${existing.status} to ${nextStatus}.`,
      });
    }

  } else if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Permission denied.',
    });
  }

  db.prepare(`
    UPDATE bookings
    SET
      status = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(nextStatus, bookingId);

  const updated = db.prepare(
    `${BOOKING_SELECT} WHERE b.id = ?`
  ).get(bookingId);

  // Notify shipper only when trucker changes the load status
  if (req.user.role === 'trucker') {
    if (nextStatus === 'in_transit') {
      createShipperNotification(
        db,
        updated,
        'Load in transit',
        `Your load from ${updated.source} to ${updated.destination} is now in transit.`
      );
    }

    if (nextStatus === 'delivered') {
      createShipperNotification(
        db,
        updated,
        'Load delivered',
        `Your load from ${updated.source} to ${updated.destination} has been delivered.`
      );
    }
  }

  return res.json({
    booking: mapBookingRow(updated),
  });
});

// Delete booking (Admin only)
router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        error: 'Invalid booking ID.',
      });
    }

    const db = getDb();

    const result = db.prepare(
      'DELETE FROM bookings WHERE id = ?'
    ).run(bookingId);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Booking not found.',
      });
    }

    return res.json({
      deleted: true,
      id: bookingId,
    });
  }
);

export default router;
