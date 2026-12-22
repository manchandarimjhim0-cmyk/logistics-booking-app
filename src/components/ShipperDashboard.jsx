
import { useCallback, useEffect, useState } from 'react';
import {
  Package,
  Plus,
  MapPin,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Radio,
  Navigation,
} from 'lucide-react';

import {
  fetchBookings,
  createSqliteBooking,
  updateBookingStatus,
  getStoredToken,
} from '../services/apiClient';

import ChatPanel from './ChatPanel';
import PaymentSection from './PaymentSection';

const API_URL = 'http://127.0.0.1:4000/api';

const initialForm = {
  source: '',
  destination: '',
  mobile: '',
  cargoDetails: '',
  vehicleType: '',
};

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const trackingSteps = [
  { key: 'pending', label: 'Booking Created' },
  { key: 'accepted', label: 'Load Accepted' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

const statusOrder = ['pending', 'accepted', 'in_transit', 'delivered'];

function BookingTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4">
        <div className="flex items-center gap-2 font-semibold text-red-700">
          <XCircle className="h-5 w-5" />
          Booking Cancelled
        </div>
        <p className="mt-1 text-sm text-red-600">
          This booking has been cancelled and will not proceed further.
        </p>
      </div>
    );
  }

  const currentIndex = statusOrder.indexOf(status);

  return (
    <div className="mt-5 rounded-xl bg-slate-50 p-4">
      <h4 className="mb-5 text-sm font-bold text-slate-800">
        Shipment Tracking
      </h4>

      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
        {trackingSteps.map((step, index) => {
          const completed = currentIndex >= index;
          const current = currentIndex === index;

          return (
            <div
              key={step.key}
              className="relative flex flex-col items-center text-center"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                  completed
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {completed ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>

              <p
                className={`mt-2 text-xs font-semibold sm:text-sm ${
                  completed ? 'text-blue-800' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>

              {current && (
                <span className="mt-1 rounded-full bg-blue-100 px-2 py-1 text-[10px] font-bold text-blue-700">
                  CURRENT STATUS
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-lg border border-blue-100 bg-white p-3 text-sm text-slate-600">
        {status === 'pending' &&
          'Your booking has been created. Waiting for a trucker to accept it.'}
        {status === 'accepted' &&
          'A trucker has accepted your load. Delivery is being prepared.'}
        {status === 'in_transit' &&
          'Your shipment is currently on its way to the destination.'}
        {status === 'delivered' &&
          'Great! Your shipment has been successfully delivered.'}
      </div>
    </div>
  );
}

function LiveTrackingCard({ bookingId, source, destination }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLocation = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/tracking/${bookingId}/location`,
        {
          headers: {
            Authorization: `Bearer ${getStoredToken()}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load truck location.');
      }

      setLocation(data.location || data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load truck location.');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadLocation();

    const intervalId = window.setInterval(loadLocation, 5000);

    return () => window.clearInterval(intervalId);
  }, [loadLocation]);

  const latitude = location?.latitude;
  const longitude = location?.longitude;

  const hasCoordinates =
    latitude !== undefined &&
    latitude !== null &&
    longitude !== undefined &&
    longitude !== null;

  const fullRouteUrl =
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(source || '')}&destination=${encodeURIComponent(destination || '')}&travelmode=driving`;

  const truckRouteUrl = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodeURIComponent(destination || '')}&travelmode=driving`
    : '';

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-blue-700" />
          <h4 className="font-bold text-slate-800">
            Live Truck Tracking
          </h4>
        </div>

        <span className="flex items-center gap-1 text-xs font-semibold text-green-700">
          <Radio className="h-4 w-4" />
          Auto refresh
        </span>
      </div>

      <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm">
        <p>
          <strong>Pickup:</strong> {source || 'Not specified'}
        </p>
        <p className="mt-1">
          <strong>Destination:</strong> {destination || 'Not specified'}
        </p>
      </div>

      <a
        href={fullRouteUrl}
        target="_blank"
        rel="noreferrer"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
      >
        <MapPin className="h-4 w-4" />
        View Full Route and Estimated Travel Time
      </a>

      {loading ? (
        <p className="py-5 text-center text-sm text-slate-500">
          Loading truck location...
        </p>
      ) : hasCoordinates && location.is_sharing !== 0 ? (
        <>
          <div className="overflow-hidden rounded-xl">
            <iframe
              title={`Truck location for booking ${bookingId}`}
              width="100%"
              height="250"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
              className="border-0"
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Latitude: {latitude} | Longitude: {longitude}
          </p>

          <a
            href={`https://www.google.com/maps?q=${latitude},${longitude}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
          >
            <MapPin className="h-4 w-4" />
            Open Current Truck Location
          </a>

          <div className="mt-3">
            <a
              href={truckRouteUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline"
            >
              <Navigation className="h-4 w-4" />
              Track Truck to Destination and View ETA
            </a>
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-slate-50 p-5 text-center">
          <MapPin className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            Location not available yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            The trucker needs to start GPS location sharing.
          </p>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

export default function ShipperDashboard({ currentUser }) {
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBookings = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setRefreshing(true);
    }

    try {
      const result = await fetchBookings();
      setBookings(result.bookings || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();

    const intervalId = window.setInterval(() => {
      loadBookings();
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [loadBookings]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      await createSqliteBooking(form);
      setForm(initialForm);
      setMessage('Your load has been booked successfully!');
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Booking could not be created.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel(id) {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setError('');
    setMessage('');

    try {
      await updateBookingStatus(id, 'cancelled');
      setMessage('Booking cancelled successfully.');
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.');
    }
  }

  const total = bookings.length;

  const pending = bookings.filter(
    (booking) => booking.status === 'pending'
  ).length;

  const accepted = bookings.filter(
    (booking) =>
      ['accepted', 'in_transit'].includes(booking.status)
  ).length;

  const delivered = bookings.filter(
    (booking) => booking.status === 'delivered'
  ).length;

  const stats = [
    { label: 'Total Bookings', value: total, icon: Package },
    { label: 'Pending', value: pending, icon: Clock },
    { label: 'In Progress', value: accepted, icon: Truck },
    { label: 'Delivered', value: delivered, icon: CheckCircle },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome, {currentUser.fullName}!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your freight bookings from one place.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <Icon className="h-5 w-5 text-blue-700" />
              </div>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Plus className="h-5 w-5 text-blue-700" />
          <h3 className="text-lg font-bold text-slate-900">
            Create New Booking
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <input
            name="source"
            value={form.source}
            onChange={handleChange}
            placeholder="Pickup Location"
            required
            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          />

          <input
            name="destination"
            value={form.destination}
            onChange={handleChange}
            placeholder="Delivery Location"
            required
            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          />

          <input
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            placeholder="Contact Mobile Number"
            type="tel"
            required
            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          />

          <input
            name="vehicleType"
            value={form.vehicleType}
            onChange={handleChange}
            placeholder="Required Vehicle (e.g. Truck, Trailer)"
            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
          />

          <textarea
            name="cargoDetails"
            value={form.cargoDetails}
            onChange={handleChange}
            placeholder="Cargo Details (weight, goods, instructions)"
            rows="3"
            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 sm:col-span-2"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60 sm:col-span-2"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Creating Booking...' : 'Create Booking'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              My Bookings
            </h3>
            <p className="text-sm text-slate-500">
              Track and manage your freight requests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-green-700">
              <Radio className="h-4 w-4" />
              Live tracking
            </span>

            <button
              type="button"
              onClick={() => loadBookings(true)}
              disabled={refreshing}
              className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              title="Refresh bookings"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing ? 'animate-spin' : ''
                }`}
              />
            </button>
          </div>
        </div>

        <p className="mb-4 text-xs text-slate-500">
          Booking statuses automatically refresh every 10 seconds.
        </p>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading bookings...
          </p>
        ) : bookings.length === 0 ? (
          <div className="py-10 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">
              No bookings yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first freight booking above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <MapPin className="h-4 w-4 text-blue-700" />
                      {booking.source} → {booking.destination}
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      Booking #{booking.id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[booking.status] ||
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {booking.status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <p>
                    <strong>Cargo:</strong>{' '}
                    {booking.cargoDetails || 'Not specified'}
                  </p>

                  <p>
                    <strong>Vehicle:</strong>{' '}
                    {booking.vehicleType || 'Not specified'}
                  </p>

                  <p>
                    <strong>Contact:</strong>{' '}
                    {booking.mobile || 'Not specified'}
                  </p>

                  <p>
                    <strong>Trucker:</strong>{' '}
                    {booking.truckerName || 'Not assigned'}
                  </p>
                </div>

                <BookingTimeline status={booking.status} />

                {['accepted', 'in_transit'].includes(booking.status) && (
                  <LiveTrackingCard
                    bookingId={booking.id}
                    source={booking.source}
                    destination={booking.destination}
                  />
                )}

                {booking.status !== 'cancelled' && (
                  <div className="mt-5 space-y-5">
                    <PaymentSection bookingId={booking.id} />

                    {['accepted', 'in_transit', 'delivered'].includes(
                      booking.status
                    ) && (
                      <ChatPanel
                        bookingId={booking.id}
                        currentUserId={currentUser.id}
                      />
                    )}
                  </div>
                )}

                {booking.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking.id)}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
