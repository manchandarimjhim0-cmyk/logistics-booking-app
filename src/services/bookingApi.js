const GOOGLE_SCRIPT_URL = import.meta.env?.VITE_GOOGLE_SCRIPT_URL?.trim() || '';

/**
 * Formats the current date/time in Asia/Kolkata as "YYYY-MM-DD HH:mm:ss IST"
 * so Google Sheets receives a clear, sortable timestamp.
 */
export function formatBookingTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === '24' ? '00' : map.hour;
  return `${map.year}-${map.month}-${map.day} ${hour}:${map.minute}:${map.second} IST`;
}

export function isSheetsIntegrationConfigured() {
  return Boolean(GOOGLE_SCRIPT_URL);
}

/**
 * Verifies that Google Apps Script explicitly confirmed the booking was saved.
 */
function isBookingConfirmed(data) {
  if (!data || typeof data !== 'object') {
    return false;
  }

  if (
    data.status === 'error' ||
    data.result === 'error' ||
    data.success === false ||
    data.ok === false
  ) {
    return false;
  }

  return (
    data.status === 'success' ||
    data.result === 'success' ||
    data.success === true ||
    data.ok === true
  );
}

/**
 * Sends a validated booking entry to the configured Google Apps Script Web App
 * with exact JSON fields { source, destination, mobile }.
 * Requires VITE_GOOGLE_SCRIPT_URL and an explicit confirmation response before
 * reporting success.
 */
export async function submitBooking({ source, destination, mobile, phone }) {
  if (!GOOGLE_SCRIPT_URL) {
    const error = new Error(
      'Google Sheets is not connected yet. Your booking was not saved. Please configure VITE_GOOGLE_SCRIPT_URL with your deployed Google Apps Script Web App URL.'
    );
    error.code = 'SHEETS_NOT_CONFIGURED';
    throw error;
  }

  const mobileNumber = String(mobile ?? phone ?? '').trim();
  const payload = {
    source,
    destination,
    mobile: mobileNumber,
  };

  let response;
  try {
    response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Network error while connecting to Google Sheets. Please check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Google Sheets endpoint returned HTTP ${response.status}. Booking was not saved.`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      'Unable to confirm that Google Sheets saved your booking. Verify your Apps Script Web App URL and ensure access is set to "Anyone".'
    );
  }

  if (!isBookingConfirmed(data)) {
    throw new Error(
      (data && data.message) ||
        (data && data.error) ||
        'Google Sheets did not confirm saving your booking. Please try again.'
    );
  }

  return {
    ok: true,
    entry: {
      ...payload,
      timestamp: data.timestamp || formatBookingTimestamp(),
    },
  };
}
