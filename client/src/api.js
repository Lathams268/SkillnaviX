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

function extractServerErrorMessage(data, rawText, status) {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (Array.isArray(data.details) && data.details.length > 0) {
      const firstDetail = data.details.find((d) => typeof d?.message === 'string' && d.message.trim());
      if (firstDetail) return firstDetail.message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
  }
  if (rawText && !rawText.trim().startsWith('<')) {
    return rawText.trim().slice(0, 240);
  }
  return `Server returned error (${status}). Please check your input and try again.`;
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

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });
  } catch {
    const err = new Error('Unable to reach the SkillnaviX server. Please check that the server is running.');
    err.status = 0;
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  const rawText = await res.text();
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    if (res.status === 401 && (data.error === 'SESSION_SUPERSEDED' || data.error === 'INVALID_TOKEN')) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('skillnavix:session-ended', { detail: data }));
    }
    const message = extractServerErrorMessage(data, rawText, res.status);
    const err = new Error(message);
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
