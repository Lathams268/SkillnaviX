const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('skillnavix_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('skillnavix_token', token);
  } else {
    localStorage.removeItem('skillnavix_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && (data.error === 'SESSION_SUPERSEDED' || data.error === 'INVALID_TOKEN')) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('skillnavix:session-ended', { detail: data }));
    }
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.code = data.error;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body ?? {})
    }),
  patch: (path, body) =>
    request(path, {
      method: 'PATCH',
      body: JSON.stringify(body ?? {})
    }),
  delete: (path) => request(path, { method: 'DELETE' })
};
