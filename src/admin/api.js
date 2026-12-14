export class ApiError extends Error {
  constructor(status, code, message, data = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export const CONTENT_SYNC_CHANNEL = 'bb-content-sync';
export const CONTENT_SYNC_STORAGE_KEY = 'bb_content_synced_at';

export function broadcastContentSync(url) {
  if (typeof window === 'undefined') return;
  const payload = { at: Date.now(), source: url };
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CONTENT_SYNC_CHANNEL);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage?.setItem(CONTENT_SYNC_STORAGE_KEY, String(payload.at));
  } catch {
    // ignore
  }
  try {
    window.dispatchEvent(new CustomEvent('bb:content-sync', { detail: payload }));
  } catch {
    // ignore
  }
}

export async function apiRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    'X-BB-CSRF': '1',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body !== undefined && typeof body !== 'string') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
    credentials: 'include',
    cache: 'no-store',
  });

  const text = await res.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.code || 'API_ERROR',
      data.error || `Request failed (${res.status})`,
      data,
    );
  }

  if (method !== 'GET' && url.startsWith('/api/admin/')) {
    broadcastContentSync(url);
  }

  return data;
}
