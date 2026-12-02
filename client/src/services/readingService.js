const TOKEN_KEY = 'sweety_token';
const USER_KEY = 'sweety_user';
const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export function getStoredSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY);
  if (!token || !userRaw) return null;
  try {
    return { token, user: JSON.parse(userRaw) };
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const session = getStoredSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const readingService = {
  register(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getMe() {
    return request('/auth/me');
  },
  getReadings(date) {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/readings${query}`);
  },
  createReading(payload) {
    return request('/readings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateReading(id, payload) {
    return request(`/readings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteReading(id) {
    return request(`/readings/${id}`, {
      method: 'DELETE',
    });
  },
  getReports(date) {
    return request(`/reports?date=${encodeURIComponent(date)}`);
  },
};
