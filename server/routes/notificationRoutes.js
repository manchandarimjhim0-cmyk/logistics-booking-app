
import express from 'express';
import { getDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Get logged-in user's notifications
router.get('/', requireAuth, (req, res) => {
  try {
    const db = getDb();

    const notifications = db.prepare(`
      SELECT
        id,
        user_id AS userId,
        booking_id AS bookingId,
        title,
        message,
        is_read AS isRead,
        created_at AS createdAt
      FROM notifications
      WHERE user_id = ?
      ORDER BY created_at DESC, id DESC
    `).all(req.user.id);

    const unreadCount = notifications.filter(
      (notification) => notification.isRead === 0
    ).length;

    return res.json({
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error('Fetch notifications error:', error);
    return res.status(500).json({
      error: 'Unable to fetch notifications.',
    });
  }
});

// Mark one notification as read
router.patch('/:id/read', requireAuth, (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId) || notificationId <= 0) {
      return res.status(400).json({
        error: 'Invalid notification ID.',
      });
    }

    const db = getDb();

    const result = db.prepare(`
      UPDATE notifications
      SET is_read = 1
      WHERE id = ? AND user_id = ?
    `).run(notificationId, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Notification not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Notification marked as read.',
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return res.status(500).json({
      error: 'Unable to update notification.',
    });
  }
});

// Mark all notifications as read
router.patch('/read-all', requireAuth, (req, res) => {
  try {
    const db = getDb();

    db.prepare(`
      UPDATE notifications
      SET is_read = 1
      WHERE user_id = ? AND is_read = 0
    `).run(req.user.id);

    return res.json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    return res.status(500).json({
      error: 'Unable to update notifications.',
    });
  }
});

export default router;
