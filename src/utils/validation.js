const LOCATION_MIN_LENGTH = 2;
const LOCATION_MAX_LENGTH = 120;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes an Indian mobile number by stripping spaces, dashes,
 * parentheses, a leading "+91" / "91" country code, or a leading "0".
 */
export function normalizeIndianPhone(rawValue = '') {
  let digits = String(rawValue).replace(/[\s\-().+]/g, '');

  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }

  return digits;
}

export function validateLocationField(value, fieldLabel) {
  const trimmed = String(value || '').trim();

  if (!trimmed) {
    return `${fieldLabel} is required.`;
  }
  if (trimmed.length < LOCATION_MIN_LENGTH) {
    return `${fieldLabel} must be at least ${LOCATION_MIN_LENGTH} characters.`;
  }
  if (trimmed.length > LOCATION_MAX_LENGTH) {
    return `${fieldLabel} must be under ${LOCATION_MAX_LENGTH} characters.`;
  }
  if (!/[a-zA-Z]/.test(trimmed)) {
    return `Please enter a valid city, hub, or area name for ${fieldLabel.toLowerCase()}.`;
  }

  return '';
}

export function validatePhoneField(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) {
    return 'Customer mobile number is required.';
  }

  const normalized = normalizeIndianPhone(trimmed);
  if (!/^\d+$/.test(normalized)) {
    return 'Mobile number should contain digits only.';
  }
  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
  }

  return '';
}

/**
 * Validates the complete booking form and returns field-level errors
 * along with sanitized values ready for submission.
 */
export function validateBookingForm(values) {
  const source = String(values.source || '').trim();
  const destination = String(values.destination || '').trim();
  const normalizedPhone = normalizeIndianPhone(values.phone || '');

  const errors = {
    source: validateLocationField(source, 'Source location'),
    destination: validateLocationField(destination, 'Destination location'),
    phone: validatePhoneField(values.phone),
  };

  if (
    !errors.source &&
    !errors.destination &&
    source.toLowerCase() === destination.toLowerCase()
  ) {
    errors.destination = 'Destination location must differ from source location.';
  }

  const isValid = !errors.source && !errors.destination && !errors.phone;

  return {
    isValid,
    errors,
    sanitized: {
      source,
      destination,
      phone: normalizedPhone,
    },
  };
}
