const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const VALID_ROLES = ['admin', 'shipper', 'trucker'];
export const PUBLIC_ROLES = ['shipper', 'trucker'];
export const VALID_BOOKING_STATUSES = [
  'pending',
  'accepted',
  'in_transit',
  'delivered',
  'cancelled',
];

export function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase();
}

export function normalizeIndianPhone(value = '') {
  let digits = String(value).replace(/[\s\-().+]/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function isValidIndianMobile(mobile) {
  return INDIAN_MOBILE_REGEX.test(normalizeIndianPhone(mobile));
}

export function sanitizeUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    role: row.role,
    companyName: row.company_name || '',
    vehicleNumber: row.vehicle_number || '',
    vehicleType: row.vehicle_type || '',
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}
