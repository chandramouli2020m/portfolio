import { DEFAULT_PORTFOLIO_DATA } from '../../shared/defaultPortfolio.js';

const STORAGE_KEY = 'chandra_mouli_portfolio_v7';
const SYNC_CHANNEL = 'chandra_mouli_portfolio_sync_v7';

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_DATA));
}

export function loadCachedPortfolio() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Number(parsed.version) >= 7 &&
      parsed.profile &&
      Array.isArray(parsed.projects)
    ) {
      return parsed;
    }
    return cloneDefault();
  } catch {
    return cloneDefault();
  }
}

export function saveCachedPortfolio(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL);
      ch.postMessage({ type: 'PORTFOLIO_UPDATED', data });
      ch.close();
    }
  } catch {
    // Ignore storage quota issues
  }
}

export function subscribePortfolioUpdates(onUpdate) {
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        onUpdate(JSON.parse(event.newValue));
      } catch {
        // Ignore malformed storage event
      }
    }
  };
  window.addEventListener('storage', handleStorage);

  let channel = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(SYNC_CHANNEL);
    channel.onmessage = (event) => {
      if (event.data?.type === 'PORTFOLIO_UPDATED' && event.data?.data) {
        onUpdate(event.data.data);
      }
    };
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) channel.close();
  };
}

export async function fetchPortfolio() {
  try {
    const res = await fetch('/api/portfolio', {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to load portfolio');
    const data = await res.json();
    saveCachedPortfolio(data);
    return data;
  } catch {
    return loadCachedPortfolio();
  }
}

export async function publishPortfolio(data) {
  const res = await fetch('/api/portfolio', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ...data, version: 7 }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Failed to publish portfolio changes.');
  }
  saveCachedPortfolio(payload);
  return payload;
}

export async function resetPortfolioRemote() {
  const res = await fetch('/api/portfolio/reset', {
    method: 'POST',
    credentials: 'include',
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Failed to reset portfolio.');
  }
  saveCachedPortfolio(payload);
  return payload;
}

export async function uploadImageFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Image upload failed.');
  }
  return payload.url;
}

export async function uploadResumePdf(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/upload-resume', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Resume PDF upload failed.');
  }
  return { url: payload.url, name: payload.name || file.name };
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {}),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Request failed.');
  }
  return payload;
}

export const authApi = {
  async getSession() {
    const res = await fetch('/api/auth/session', {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) return { authenticated: false };
    return res.json();
  },
  login(password) {
    return postJson('/api/auth/login', { password });
  },
  logout() {
    return postJson('/api/auth/logout', {});
  },
  forgotPassword(email) {
    return postJson('/api/auth/forgot-password', { email });
  },
  verifyOtp(email, otp) {
    return postJson('/api/auth/verify-otp', { email, otp });
  },
  resetPassword(email, resetToken, newPassword) {
    return postJson('/api/auth/reset-password', {
      email,
      resetToken,
      newPassword,
    });
  },
};
