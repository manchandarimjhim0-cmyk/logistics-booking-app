
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDb } from '../db.js';

const router = Router();

router.use(requireAuth);

function getBookingAccess(bookingId, user) {
  const db = getDb();

  const booking = db.prepare(
    `SELECT id, shipper_id, trucker_id
     FROM bookings WHERE id = ?`
  ).get(bookingId);

  if (!booking) return null;

  const isParticipant =
    user.role === 'admin' ||
    booking.shipper_id === user.id ||
    booking.trucker_id === user.id;

  return isParticipant ? booking : null;
}

// Get booking messages
router.get('/:bookingId/messages', (req, res) => {
  try {
    const bookingId = Number(req.params.bookingId);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({ error: 'Invalid booking ID.' });
    }

    const booking = getBookingAccess(bookingId, req.user);

    if (!booking) {
      return res.status(403).json({ error: 'You cannot access this conversation.' });
    }

    const db = getDb();

    const messages = db.prepare(
      `SELECT m.id, m.booking_id AS bookingId,
              m.sender_id AS senderId, u.full_name AS senderName,
              m.message, m.is_read AS isRead, m.created_at AS createdAt
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.booking_id = ?
       ORDER BY m.created_at ASC, m.id ASC`
    ).all(bookingId);

    return res.json({ messages });
  } catch (error) {
    console.error('Chat fetch error:', error);
    return res.status(500).json({ error: 'Unable to load messages.' });
  }
});

// Send a message
router.post('/:bookingId/messages', (req, res) => {
  try {
    const bookingId = Number(req.params.bookingId);
    const message = String(req.body?.message || '').trim();

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({ error: 'Invalid booking ID.' });
    }

    if (!message || message.length > 2000) {
      return res.status(400).json({
        error: 'Message must contain 1 to 2000 characters.',
      });
    }

    const booking = getBookingAccess(bookingId, req.user);

    if (!booking) {
      return res.status(403).json({ error: 'You cannot message this booking.' });
    }

    if (req.user.role === 'admin') {
      return res.status(403).json({
        error: 'Admin accounts cannot send booking messages.',
      });
    }

    const db = getDb();

    const result = db.prepare(
      `INSERT INTO messages (booking_id, sender_id, message)
       VALUES (?, ?, ?)`
    ).run(bookingId, req.user.id, message);

    const savedMessage = db.prepare(
      `SELECT m.id, m.booking_id AS bookingId,
              m.sender_id AS senderId, u.full_name AS senderName,
              m.message, m.is_read AS isRead, m.created_at AS createdAt
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`
    ).get(result.lastInsertRowid);

    return res.status(201).json({ message: savedMessage });
  } catch (error) {
    console.error('Chat send error:', error);
    return res.status(500).json({ error: 'Unable to send message.' });
  }
});

export default router;
