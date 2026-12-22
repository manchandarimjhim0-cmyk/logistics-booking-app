
import { Router } from 'express';
import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { getDb } from '../db.js';

const router = Router();

const BOOKING_FARE_PAISE = 50000; // ₹500

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay test keys are not configured yet.');
  }

  return {
    keyId,
    client: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
  };
}

router.use(requireAuth);

// CREATE PAYMENT ORDER
router.post('/create-order', async (req, res) => {
  try {
    if (req.user.role !== 'shipper') {
      return res.status(403).json({
        error: 'Only shippers can make payments.',
      });
    }

    const bookingId = Number(req.body.bookingId);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        error: 'Valid booking ID is required.',
      });
    }

    const db = getDb();

    const booking = db.prepare(
      'SELECT id, shipper_id, status FROM bookings WHERE id = ?'
    ).get(bookingId);

    if (!booking || booking.shipper_id !== req.user.id) {
      return res.status(404).json({
        error: 'Booking not found.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        error: 'Cancelled bookings cannot be paid.',
      });
    }

    const existingPaid = db.prepare(
      `SELECT id FROM payments
       WHERE booking_id = ? AND shipper_id = ? AND status = 'paid'`
    ).get(bookingId, req.user.id);

    if (existingPaid) {
      return res.status(409).json({
        error: 'This booking is already paid.',
      });
    }

    const { client, keyId } = getRazorpay();

    const order = await client.orders.create({
      amount: BOOKING_FARE_PAISE,
      currency: 'INR',
      receipt: `booking_${bookingId}_${Date.now()}`,
    });

    const result = db.prepare(
      `INSERT INTO payments
       (booking_id, shipper_id, amount_paise, currency,
        status, gateway, gateway_order_id)
       VALUES (?, ?, ?, 'INR', 'pending', 'razorpay', ?)`
    ).run(
      bookingId,
      req.user.id,
      BOOKING_FARE_PAISE,
      order.id
    );

    return res.status(201).json({
      paymentId: Number(result.lastInsertRowid),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    return res.status(500).json({
      error: error.message || 'Unable to create payment order.',
    });
  }
});

// VERIFY SUCCESSFUL PAYMENT
router.post('/verify', (req, res) => {
  try {
    if (req.user.role !== 'shipper') {
      return res.status(403).json({
        error: 'Only shippers can verify payments.',
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        error: 'Payment verification details are missing.',
      });
    }

    const db = getDb();

    const payment = db.prepare(
      `SELECT * FROM payments
       WHERE gateway_order_id = ? AND shipper_id = ?`
    ).get(razorpay_order_id, req.user.id);

    if (!payment) {
      return res.status(404).json({
        error: 'Payment order not found.',
      });
    }

    if (payment.status === 'paid') {
      return res.json({
        success: true,
        status: 'paid',
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return res.status(500).json({
        error: 'Payment gateway is not configured.',
      });
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expected);
    const receivedBuffer = Buffer.from(razorpay_signature);

    const valid =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!valid) {
      return res.status(400).json({
        error: 'Invalid payment signature.',
      });
    }

    db.prepare(
      `UPDATE payments
       SET status = 'paid',
           gateway_payment_id = ?,
           gateway_signature = ?,
           paid_at = CURRENT_TIMESTAMP
       WHERE id = ? AND status = 'pending'`
    ).run(
      razorpay_payment_id,
      razorpay_signature,
      payment.id
    );

    return res.json({
      success: true,
      status: 'paid',
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({
      error: 'Payment verification failed.',
    });
  }
});

// RECORD FAILED PAYMENT
router.post('/failed', (req, res) => {
  try {
    if (req.user.role !== 'shipper') {
      return res.status(403).json({
        error: 'Only shippers can update payment status.',
      });
    }

    const { orderId } = req.body || {};

    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({
        error: 'Valid payment order ID is required.',
      });
    }

    const db = getDb();

    const payment = db.prepare(
      `SELECT id, status FROM payments
       WHERE gateway_order_id = ? AND shipper_id = ?`
    ).get(orderId, req.user.id);

    if (!payment) {
      return res.status(404).json({
        error: 'Payment order not found.',
      });
    }

    if (payment.status === 'paid') {
      return res.status(409).json({
        error: 'A successful payment cannot be marked as failed.',
      });
    }

    db.prepare(
      `UPDATE payments
       SET status = 'failed'
       WHERE id = ? AND status = 'pending'`
    ).run(payment.id);

    return res.json({
      success: true,
      status: 'failed',
    });
  } catch (error) {
    console.error('Failed payment update error:', error);
    return res.status(500).json({
      error: 'Unable to update failed payment status.',
    });
  }
});

// PAYMENT HISTORY
router.get('/history', (req, res) => {
  try {
    const db = getDb();

    const payments = req.user.role === 'admin'
      ? db.prepare(
          'SELECT * FROM payments ORDER BY created_at DESC'
        ).all()
      : db.prepare(
          `SELECT * FROM payments
           WHERE shipper_id = ?
           ORDER BY created_at DESC`
        ).all(req.user.id);

    return res.json({ payments });
  } catch (error) {
    console.error('Payment history error:', error);
    return res.status(500).json({
      error: 'Unable to load payment history.',
    });
  }
});

export default router;
