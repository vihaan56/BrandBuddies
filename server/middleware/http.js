import { siteOrigin } from '../../shared/siteOrigin.js';

export class HttpError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function buildSessionCookie(name, value, { maxAgeSeconds, req }) {
  const isSecure =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL_ENV === 'production' ||
    req?.headers?.['x-forwarded-proto'] === 'https';

  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function appendSetCookie(res, cookieStr) {
  const prev = res.getHeader?.('Set-Cookie');
  if (!prev) {
    res.setHeader('Set-Cookie', cookieStr);
  } else if (Array.isArray(prev)) {
    res.setHeader('Set-Cookie', [...prev, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [prev, cookieStr]);
  }
}

export function getClientMeta(req) {
  const xff = req.headers?.['x-forwarded-for'];
  const ipAddress = Array.isArray(xff)
    ? xff[0]
    : typeof xff === 'string'
      ? xff.split(',')[0].trim()
      : req.socket?.remoteAddress || '';
  const userAgent = String(req.headers?.['user-agent'] || '').slice(0, 300);
  return { ipAddress, userAgent };
}

export async function parseJsonBody(req, maxBytes = 1024 * 1024) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return req.body;
    }
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body || '{}');
      } catch {
        throw new HttpError(400, 'INVALID_JSON', 'Invalid JSON request body.');
      }
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds size limit.'));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new HttpError(400, 'INVALID_JSON', 'Invalid JSON request body.'));
      }
    });
    req.on('error', () => {
      reject(new HttpError(400, 'READ_ERROR', 'Failed to read request body.'));
    });
  });
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

export function verifyCsrf(req) {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return;
  }
  // Allow explicit custom header OR verified same-origin Origin/Referer
  const customHeader = req.headers?.['x-bb-csrf'] || req.headers?.['x-requested-with'];
  const origin = req.headers?.origin;
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        throw new HttpError(403, 'CSRF_ORIGIN_MISMATCH', 'Cross-origin state-changing request rejected.');
      }
    } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(403, 'CSRF_INVALID_ORIGIN', 'Invalid request origin.');
    }
  }

  // Require custom header on browser cookie mutations when Origin is absent, or always accept customHeader
  if (!customHeader && !origin && req.headers?.cookie) {
    throw new HttpError(403, 'CSRF_HEADER_REQUIRED', 'Missing anti-CSRF request header.');
  }
}

export function getAppOrigin(req) {
  const configured = process.env.APP_URL || process.env.VITE_SITE_URL;
  if (configured && configured.trim()) {
    return siteOrigin(configured);
  }
  const proto = req?.headers?.['x-forwarded-proto'] || 'http';
  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host || 'localhost:5173';
  return `${proto}://${host}`;
}
