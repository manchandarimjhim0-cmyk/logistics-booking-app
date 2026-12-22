
import { useEffect, useState, useRef } from 'react';
import {
  Truck,
  MapPin,
  Package,
  CheckCircle,
  RefreshCw,
  ArrowRight,
  Navigation,
  Radio,
  RadioTower,
} from 'lucide-react';

import {
  fetchBookings,
  acceptLoad,
  updateBookingStatus,
  getStoredToken,
} from '../services/apiClient';

import ChatPanel from './ChatPanel';

const API_BASE =
  import.meta.env?.VITE_API_BASE_URL?.trim().replace(/\/$/, '') ||
  'http://127.0.0.1:4000';

const statusStyle = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
};

export default function TruckerDashboard({ currentUser }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [sharingId, setSharingId] = useState(null);
  const [gpsError, setGpsError] = useState('');

  const watchId = useRef(null);
  const sharingBookingId = useRef(null);

  async function gpsRequest(path, options = {}) {
    const token = getStoredToken();

    if (!token) {
      throw new Error('Please login again to continue.');
    }

    const response = await fetch(
      `${API_BASE}/api/tracking/${path}`,
      {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'GPS request failed.');
    }

    return data;
  }

  async function loadBookings() {
    setError('');

    try {
      const result = await fetchBookings();
      setBookings(result.bookings || []);
    } catch (err) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();

    const intervalId = window.setInterval(loadBookings, 10000);

    return () => {
      window.clearInterval(intervalId);

      if (watchId.current !== null) {
        navigator.geolocation?.clearWatch(watchId.current);
      }
    };
  }, []);

  async function handleAccept(id) {
    setBusyId(id);
    setError('');
    setMessage('');

    try {
      await acceptLoad(id);
      setMessage('Load accepted successfully!');
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Unable to accept this load.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusUpdate(id, status) {
    setBusyId(id);
    setError('');
    setMessage('');

    try {
      await updateBookingStatus(id, status);

      setMessage(
        status === 'in_transit'
          ? 'Load marked as in transit.'
          : 'Delivery marked as completed!'
      );

      await loadBookings();
    } catch (err) {
      setError(err.message || 'Unable to update booking status.');
    } finally {
      setBusyId(null);
    }
  }

  async function sendLocation(bookingId, position) {
    await gpsRequest(`${bookingId}/location`, {
      method: 'POST',
      body: JSON.stringify({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      }),
    });
  }

  function startGPS(bookingId) {
    setGpsError('');
    setMessage('');

    if (!navigator.geolocation) {
      setGpsError('Your browser does not support GPS location.');
      return;
    }

    if (!window.isSecureContext) {
      setGpsError('GPS requires HTTPS or localhost.');
      return;
    }

    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
    }

    sharingBookingId.current = bookingId;
    setSharingId(bookingId);

    watchId.current = navigator.geolocation.watchPosition(
      async (position) => {
        if (sharingBookingId.current !== bookingId) return;

        try {
          await sendLocation(bookingId, position);
          setGpsError('');
          setMessage('Your GPS location has been shared.');
        } catch (err) {
          setGpsError(err.message || 'Unable to share GPS location.');
        }
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? 'Location permission denied. Allow location access in your browser.'
            : 'Unable to get your current location. Please try again.'
        );

        if (watchId.current !== null) {
          navigator.geolocation.clearWatch(watchId.current);
          watchId.current = null;
        }

        sharingBookingId.current = null;
        setSharingId(null);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );
  }

  async function stopGPS(bookingId) {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    sharingBookingId.current = null;
    setSharingId(null);

    try {
      await gpsRequest(`${bookingId}/stop-sharing`, {
        method: 'POST',
      });

      setMessage('GPS location sharing stopped.');
      setGpsError('');
    } catch (err) {
      setGpsError(
        err.message || 'Unable to stop GPS sharing on the server.'
      );
    }
  }

  const availableLoads = bookings.filter(
    (booking) => booking.status === 'pending' && !booking.truckerId
  );

  const myLoads = bookings.filter(
    (booking) =>
      String(booking.truckerId) === String(currentUser.id)
  );

  const delivered = myLoads.filter(
    (booking) => booking.status === 'delivered'
  ).length;

  const active = myLoads.filter(
    (booking) => ['accepted', 'in_transit'].includes(booking.status)
  ).length;

  const stats = [
    {
      label: 'Available Loads',
      value: availableLoads.length,
      icon: Package,
    },
    {
      label: 'My Active Loads',
      value: active,
      icon: Truck,
    },
    {
      label: 'Delivered Loads',
      value: delivered,
      icon: CheckCircle,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome, {currentUser.fullName}!
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Find available freight and manage your deliveries.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {gpsError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {gpsError}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <Icon className="h-5 w-5 text-blue-700" />
              </div>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Available Loads */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Available Loads
            </h3>

            <p className="text-sm text-slate-500">
              Pending bookings waiting for a trucker.
            </p>
          </div>

          <button
            onClick={loadBookings}
            type="button"
            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading available loads...
          </p>
        ) : availableLoads.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No available loads right now.
          </p>
        ) : (
          <div className="space-y-4">
            {availableLoads.map((booking) => (
              <div
                key={booking.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <MapPin className="h-4 w-4 text-blue-700" />
                      {booking.source} → {booking.destination}
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      Booking #{booking.id}
                    </p>
                  </div>

                  <span className="h-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    PENDING
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <p>
                    <strong>Shipper:</strong>{' '}
                    {booking.shipperName || 'Shipper'}
                  </p>

                  <p>
                    <strong>Vehicle:</strong>{' '}
                    {booking.vehicleType || 'Not specified'}
                  </p>

                  <p>
                    <strong>Cargo:</strong>{' '}
                    {booking.cargoDetails || 'Not specified'}
                  </p>

                  <p>
                    <strong>Contact:</strong>{' '}
                    {booking.mobile || 'Not specified'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyId === booking.id}
                  onClick={() => handleAccept(booking.id)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  <Truck className="h-4 w-4" />
                  {busyId === booking.id
                    ? 'Accepting...'
                    : 'Accept Load'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Assigned Loads */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900">
          My Assigned Loads
        </h3>

        <p className="mb-5 text-sm text-slate-500">
          Manage deliveries, share GPS location and chat with the shipper.
        </p>

        {loading ? (
          <p className="py-6 text-center text-slate-500">
            Loading...
          </p>
        ) : myLoads.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            You have not accepted any loads yet.
          </p>
        ) : (
          <div className="space-y-4">
            {myLoads.map((booking) => (
              <div
                key={booking.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="font-semibold text-slate-900">
                    {booking.source} → {booking.destination}

                    <p className="mt-1 text-xs text-slate-500">
                      Booking #{booking.id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[booking.status] ||
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {booking.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                {/* GPS Tracking */}
                {['accepted', 'in_transit'].includes(booking.status) && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <RadioTower className="h-5 w-5 text-blue-700" />
                      Live GPS Tracking
                    </div>

                    {sharingId === booking.id ? (
                      <button
                        type="button"
                        onClick={() => stopGPS(booking.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        <Radio className="h-4 w-4" />
                        Stop GPS Sharing
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startGPS(booking.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                      >
                        <Navigation className="h-4 w-4" />
                        Start GPS Sharing
                      </button>
                    )}

                    <p className="mt-2 text-xs text-slate-500">
                      Your location is shared with the shipper of this
                      booking only while GPS sharing is active.
                    </p>
                  </div>
                )}

                {/* Delivery Status */}
                {booking.status === 'accepted' && (
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() =>
                      handleStatusUpdate(booking.id, 'in_transit')
                    }
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                  >
                    <ArrowRight className="h-4 w-4" />
                    Start Delivery
                  </button>
                )}

                {booking.status === 'in_transit' && (
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() =>
                      handleStatusUpdate(booking.id, 'delivered')
                    }
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Mark as Delivered
                  </button>
                )}

                {booking.status === 'delivered' && (
                  <p className="mt-3 text-sm font-medium text-green-700">
                    <CheckCircle className="mr-1 inline h-4 w-4" />
                    Delivery completed.
                  </p>
                )}

                {/* Booking Chat */}
                {['accepted', 'in_transit', 'delivered'].includes(
                  booking.status
                ) && (
                  <div className="mt-5 border-t border-slate-200 pt-5">
                    <ChatPanel
                      bookingId={booking.id}
                      currentUserId={currentUser.id}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
