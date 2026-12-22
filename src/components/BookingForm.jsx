
import { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUpDown,
  CheckCircle2,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';

import { submitBooking } from '../services/bookingApi';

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

  const validateSingleField = (name, nextValues) => {
    if (name === 'source') {
      return validateLocationField(nextValues.source, 'Source location');
    }

    if (name === 'destination') {
      const destinationError = validateLocationField(
        nextValues.destination,
        'Destination location'
      );

      if (destinationError) return destinationError;

      if (
        nextValues.source.trim() &&
        nextValues.destination.trim() &&
        nextValues.source.trim().toLowerCase() ===
          nextValues.destination.trim().toLowerCase()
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
      setErrors((previous) => ({
        ...previous,
        [name]: validateSingleField(name, nextValues),
        ...(name === 'source' && touched.destination
          ? {
              destination: validateSingleField('destination', nextValues),
            }
          : {}),
      }));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;

    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({
      ...previous,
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
      setErrors((previous) => ({
        ...previous,
        source: touched.source
          ? validateSingleField('source', nextValues)
          : previous.source,
        destination: touched.destination
          ? validateSingleField('destination', nextValues)
          : previous.destination,
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const validation = validateBookingForm(values);

    setTouched({
      source: true,
      destination: true,
      phone: true,
    });

    setErrors(validation.errors);

    if (!validation.isValid) return;

    setIsSubmitting(true);

    try {
      const result = await submitBooking({
        source: validation.sanitized.source,
        destination: validation.sanitized.destination,
        mobile: validation.sanitized.phone,
      });

      setConfirmation(result);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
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

  const inputClass = (field) =>
    `w-full rounded-xl border bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-4 ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
        : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/10'
    }`;

  if (confirmation) {
    const { entry } = confirmation;

    return (
      <div
        role="status"
        aria-live="polite"
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-black/20"
      >
        <div className="bg-slate-950 px-6 py-7 text-center text-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <h2 className="mt-4 text-2xl font-bold">Booking Confirmed!</h2>
          <p className="mt-2 text-sm text-slate-300">
            Your booking request has been submitted successfully.
          </p>
        </div>

        <div className="space-y-4 p-6 sm:p-7">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Pickup Location
                </p>
                <p className="mt-1 break-words font-semibold text-slate-900">
                  {entry.source}
                </p>
              </div>
            </div>

            <div className="ml-2.5 my-3 h-6 border-l-2 border-dashed border-slate-300" />

            <div className="flex items-start gap-3">
              <Navigation className="mt-1 h-5 w-5 shrink-0 text-orange-500" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Delivery Location
                </p>
                <p className="mt-1 break-words font-semibold text-slate-900">
                  {entry.destination}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 text-sm">
            <span className="text-slate-500">Mobile Number</span>
            <span className="font-semibold text-slate-900">
              +91 {entry.mobile}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-500">Booking Time</span>
            <span className="text-right font-medium text-slate-700">
              {entry.timestamp}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            Book Another Load
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl shadow-black/25">
      <div className="bg-slate-950 px-6 py-6 text-white sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              Quick Booking
            </span>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
              Book Your Truck
            </h2>

            <p className="mt-1.5 text-sm text-slate-400">
              Tell us where your goods need to go.
            </p>
          </div>

          <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-orange-400 sm:flex">
            <Truck className="h-7 w-7" />
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-7">
        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="source"
              className="mb-2 block text-sm font-bold text-slate-800"
            >
              Pickup Location <span className="text-orange-500">*</span>
            </label>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-emerald-600" />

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
                className={inputClass('source')}
              />
            </div>

            {errors.source && (
              <p id="source-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.source}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <button
              type="button"
              onClick={handleSwapLocations}
              title="Swap pickup and delivery locations"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              Swap Route
            </button>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div>
            <label
              htmlFor="destination"
              className="mb-2 block text-sm font-bold text-slate-800"
            >
              Delivery Location <span className="text-orange-500">*</span>
            </label>

            <div className="relative">
              <Navigation className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-orange-500" />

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
                aria-describedby={
                  errors.destination ? 'destination-error' : undefined
                }
                className={inputClass('destination')}
              />
            </div>

            {errors.destination && (
              <p
                id="destination-error"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.destination}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-bold text-slate-800"
            >
              Mobile Number <span className="text-orange-500">*</span>
            </label>

            <div className="flex">
              <span className="inline-flex items-center gap-2 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3.5 text-sm font-bold text-slate-700">
                <Phone className="h-4 w-4 text-slate-500" />
                +91
              </span>

              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                maxLength={14}
                placeholder="10-digit mobile number"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
                className={`min-w-0 flex-1 rounded-r-xl border bg-slate-50 px-3.5 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-4 ${
                  errors.phone
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                    : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/10'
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
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-orange-500/30 focus:outline-none focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Submitting Booking...
              </>
            ) : (
              <>
                Submit Booking
                <ArrowDown className="h-4 w-4 rotate-[-90deg]" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 pt-1 text-center text-xs font-medium text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Your booking details are handled securely.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
