import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  isSheetsIntegrationConfigured,
  submitBooking,
} from '../services/bookingApi';
import {
  validateBookingForm,
  validateLocationField,
  validatePhoneField,
} from '../utils/validation';

const INITIAL_VALUES = {
  source: '',
  destination: '',
  phone: '',
};

export default function BookingForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const sheetsConnected = isSheetsIntegrationConfigured();

  const validateSingleField = (name, nextValues) => {
    if (name === 'source') {
      return validateLocationField(nextValues.source, 'Source location');
    }
    if (name === 'destination') {
      const destErr = validateLocationField(nextValues.destination, 'Destination location');
      if (destErr) return destErr;
      if (
        nextValues.source.trim() &&
        nextValues.destination.trim() &&
        nextValues.source.trim().toLowerCase() === nextValues.destination.trim().toLowerCase()
      ) {
        return 'Destination location must differ from source location.';
      }
      return '';
    }
    if (name === 'phone') {
      return validatePhoneField(nextValues.phone);
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setSubmitError('');

    if (touched[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateSingleField(name, nextValues),
        ...(name === 'source' && touched.destination
          ? { destination: validateSingleField('destination', nextValues) }
          : {}),
      }));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateSingleField(name, values),
    }));
  };

  const handleSwapLocations = () => {
    const nextValues = {
      ...values,
      source: values.destination,
      destination: values.source,
    };
    setValues(nextValues);
    setSubmitError('');

    if (touched.source || touched.destination) {
      setErrors((prev) => ({
        ...prev,
        source: touched.source ? validateSingleField('source', nextValues) : prev.source,
        destination: touched.destination
          ? validateSingleField('destination', nextValues)
          : prev.destination,
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const validation = validateBookingForm(values);
    setTouched({ source: true, destination: true, phone: true });
    setErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitBooking({
        source: validation.sanitized.source,
        destination: validation.sanitized.destination,
        mobile: validation.sanitized.phone,
      });
      setConfirmation(result);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your booking right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setTouched({});
    setErrors({});
    setSubmitError('');
    setConfirmation(null);
  };

  if (confirmation) {
    const { entry } = confirmation;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl shadow-slate-950/25 sm:p-7"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Booking Confirmed</h2>
            <p className="mt-1 text-sm text-slate-600">
              Your booking details have been saved to Google Sheets.
            </p>
          </div>
        </div>

        <dl className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="font-medium text-slate-500">Pickup Location</dt>
            <dd className="text-right font-semibold text-slate-900">{entry.source}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="font-medium text-slate-500">Delivery Location</dt>
            <dd className="text-right font-semibold text-slate-900">{entry.destination}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="font-medium text-slate-500">Mobile Number</dt>
            <dd className="text-right font-semibold text-slate-900">+91 {entry.mobile}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-t border-slate-200 pt-2.5">
            <dt className="font-medium text-slate-500">Timestamp</dt>
            <dd className="text-right font-medium text-slate-700">{entry.timestamp}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleReset}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Book Another Load</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-950/25 sm:p-7">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
          Quick Load Request
        </span>
        <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Book Your Truck
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter pickup, drop location, and your 10-digit mobile number.
        </p>
      </div>

      {!sheetsConnected && !submitError && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <span>
            <strong>Google Sheets not connected:</strong> Add{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
              VITE_GOOGLE_SCRIPT_URL
            </code>{' '}
            in <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">.env</code>{' '}
            before submitting live bookings.
          </span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="relative space-y-3">
          {/* Source Location */}
          <div>
            <label
              htmlFor="source"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Source / Pickup Location <span className="text-orange-600">*</span>
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-600"
                aria-hidden="true"
              />
              <input
                id="source"
                name="source"
                type="text"
                autoComplete="off"
                placeholder="Enter pickup city or hub"
                value={values.source}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.source)}
                aria-describedby={errors.source ? 'source-error' : undefined}
                className={`w-full rounded-xl border bg-slate-50 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.source
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
                }`}
              />
            </div>
            {errors.source && (
              <p id="source-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.source}
              </p>
            )}
          </div>

          {/* Swap button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSwapLocations}
              title="Swap source and destination"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Swap</span>
            </button>
          </div>

          {/* Destination Location */}
          <div>
            <label
              htmlFor="destination"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Destination / Delivery Location <span className="text-orange-600">*</span>
            </label>
            <div className="relative">
              <Navigation
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-orange-500"
                aria-hidden="true"
              />
              <input
                id="destination"
                name="destination"
                type="text"
                autoComplete="off"
                placeholder="Enter delivery city or hub"
                value={values.destination}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.destination)}
                aria-describedby={errors.destination ? 'destination-error' : undefined}
                className={`w-full rounded-xl border bg-slate-50 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.destination
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
                }`}
              />
            </div>
            {errors.destination && (
              <p id="destination-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.destination}
              </p>
            )}
          </div>
        </div>

        {/* Customer Mobile Number */}
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Customer Mobile Number <span className="text-orange-600">*</span>
          </label>
          <div className="flex">
            <span className="inline-flex items-center gap-1.5 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-700">
              <Phone className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>+91</span>
            </span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              placeholder="Enter 10-digit mobile number"
              value={values.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              className={`w-full rounded-r-xl border bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                errors.phone
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
              }`}
            />
          </div>
          {errors.phone && (
            <p id="phone-error" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.phone}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Submitting Booking...</span>
            </>
          ) : (
            <span>Submit Booking</span>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>No login required. Instant route &amp; timestamp logging.</span>
        </p>
      </form>
    </div>
  );
}
