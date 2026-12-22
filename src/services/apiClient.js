
const API_BASE = import.meta.env?.VITE_API_BASE_URL?.trim().replace(/\/$/, '') || '';
const TOKEN_STORAGE_KEY = 'logistics_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function clearStoredToken() {
  setStoredToken('');
}

async function requestJson(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the backend API server. Make sure the SQLite API server is running.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Fallback if non-JSON response
  }

  if (!response.ok) {
    const err = new Error(
      (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}.`
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

export function signupUser(payload) {
  return requestJson('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser() {
  return requestJson('/api/auth/me');
}

export function fetchBookings() {
  return requestJson('/api/bookings');
}

export function createSqliteBooking(payload) {
  return requestJson('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function acceptLoad(bookingId) {
  return requestJson(`/api/bookings/${bookingId}/accept`, {
    method: 'PATCH',
  });
}

export function updateBookingStatus(bookingId, status) {
  return requestJson(`/api/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteBooking(bookingId) {
  return requestJson(`/api/bookings/${bookingId}`, {
    method: 'DELETE',
  });
}

export function fetchAdminOverview() {
  return requestJson('/api/admin/overview');
}

export function fetchAdminUsers() {
  return requestJson('/api/admin/users');
}

export function toggleUserActive(userId, isActive) {
  return requestJson(`/api/admin/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
}

// Notifications
export function fetchNotifications() {
  return requestJson('/api/notifications');
}

export function markNotificationRead(notificationId) {
  return requestJson(`/api/notifications/${notificationId}/read`, {
    method: 'PATCH',
  });
}

export function markAllNotificationsRead() {
  return requestJson('/api/notifications/read-all', {
    method: 'PATCH',
  });
}
