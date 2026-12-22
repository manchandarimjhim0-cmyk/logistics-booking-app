
import { useCallback, useEffect, useState } from 'react';
import { CreditCard, ShieldCheck, RefreshCw } from 'lucide-react';
import { getStoredToken } from '../services/apiClient';

const API_BASE =
  import.meta.env?.VITE_API_BASE_URL?.trim().replace(/\/$/, '') ||
  'http://127.0.0.1:4000';

export default function PaymentSection({ bookingId }) {
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const token = getStoredToken();

  const request = useCallback(async (path, options = {}) => {
    if (!token) throw new Error('Please login again.');

    const response = await fetch(`${API_BASE}/api/payments/${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'Payment request failed.');
    }

    return data;
  }, [token]);

  const loadPaymentHistory = useCallback(async () => {
    setHistoryLoading(true);
    setError('');

    try {
      const data = await request('history');
      const list = Array.isArray(data.payments) ? data.payments : [];

      setTransactions(list);

      const bookingPayments = list.filter(
        (item) =>
          String(item.booking_id ?? item.bookingId) === String(bookingId)
      );

      const latestPayment = bookingPayments[0];

      setStatus(latestPayment?.status || 'pending');
    } catch (err) {
      setError(err.message || 'Unable to load payment history.');
    } finally {
      setHistoryLoading(false);
    }
  }, [bookingId, request]);

  useEffect(() => {
    loadPaymentHistory();
  }, [loadPaymentHistory]);

  async function handlePayment() {
    setLoading(true);
    setError('');
    setNotice('');

    try {
      const order = await request('create-order', {
        method: 'POST',
        body: JSON.stringify({ bookingId }),
      });

      const scriptLoaded = await new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      if (!scriptLoaded) {
        throw new Error('Payment gateway could not be loaded.');
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'TruckSaathi',
        description: `Booking #${bookingId}`,
        order_id: order.orderId,

        handler: async (paymentResponse) => {
          try {
            await request('verify', {
              method: 'POST',
              body: JSON.stringify(paymentResponse),
            });

            setStatus('paid');
            setNotice('Payment successful! Your transaction is verified.');
            await loadPaymentHistory();
          } catch (err) {
            setError(err.message || 'Payment verification failed.');
            await loadPaymentHistory();
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      });

      checkout.on('payment.failed', async (response) => {
        const failureMessage =
          response.error?.description || 'Payment failed. Please try again.';

        setError(failureMessage);
        setLoading(false);

        try {
          await request('failed', {
            method: 'POST',
            body: JSON.stringify({
              orderId: order.orderId,
            }),
          });

          setStatus('failed');
          setNotice('Failed transaction has been saved in your history.');
          await loadPaymentHistory();
        } catch (err) {
          setError(
            `${failureMessage} Could not save failure status: ${err.message}`
          );
        }
      });

      checkout.open();
    } catch (err) {
      setError(err.message || 'Payment could not be started.');
      setLoading(false);
    }
  }

  const bookingTransactions = transactions.filter(
    (item) =>
      String(item.booking_id ?? item.bookingId) === String(bookingId)
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Booking Payment</h3>
          <p className="mt-1 text-sm text-slate-500">
            Secure online payment for Booking #{bookingId}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
            status === 'paid'
              ? 'bg-green-100 text-green-800'
              : status === 'failed'
              ? 'bg-red-100 text-red-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-5 rounded-xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">Demo booking fare</p>
        <p className="mt-1 text-3xl font-extrabold text-slate-900">
          ₹500
        </p>

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-green-600" />
          Payment processed through Razorpay Checkout
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {notice && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {status !== 'paid' && (
          <button
            type="button"
            onClick={handlePayment}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {loading ? 'Processing...' : 'Pay ₹500'}
          </button>
        )}

        <button
          type="button"
          onClick={loadPaymentHistory}
          disabled={historyLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh History
        </button>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-4">
        <h4 className="font-semibold text-slate-900">
          Transaction History
        </h4>

        {historyLoading ? (
          <p className="mt-3 text-sm text-slate-500">
            Loading transactions...
          </p>
        ) : bookingTransactions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No transactions found for this booking.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {bookingTransactions.map((item, index) => (
              <div
                key={item.id || item.gateway_order_id || index}
                className="rounded-lg border border-slate-200 p-3"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-800">
                    ₹{Number(item.amount_paise || 50000) / 100}
                  </span>

                  <span
                    className={`text-xs font-bold uppercase ${
                      item.status === 'paid'
                        ? 'text-green-700'
                        : item.status === 'failed'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-1 break-all text-xs text-slate-500">
                  Order: {item.gateway_order_id || 'Not available'}
                </p>

                {item.gateway_payment_id && (
                  <p className="mt-1 break-all text-xs text-slate-500">
                    Payment ID: {item.gateway_payment_id}
                  </p>
                )}

                {item.created_at && (
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
