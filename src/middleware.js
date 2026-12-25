// src/middleware.js
import { defineMiddleware } from 'astro:middleware';
import { verifySession } from './lib/session';

export const onRequest = defineMiddleware(async (context, next) => {
  const secret = import.meta.env.SESSION_SECRET || process.env.SESSION_SECRET;
  const raw = context.cookies.get('session')?.value || null;

  let session = null;
  if (raw && secret) {
    session = await verifySession(raw, secret);
  }

  context.locals.session = session;

  const response = await next();
  const isProd = import.meta.env.PROD;

  // Cabeceras que aplican siempre (también en dev)
  const alwaysHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };

  // Cabeceras extra solo en producción (HTTPS real)
  const prodHeaders = isProd ? {
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://github.com https://avatars.githubusercontent.com https://*.githubusercontent.com",
      "font-src 'self' data:",
      "connect-src 'self' https://unpkg.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join('; '),
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  } : {};

  const finalHeaders = { ...alwaysHeaders, ...prodHeaders };

  // Intenta mutar los headers del response original (lo normal en Astro)
  try {
    for (const [k, v] of Object.entries(finalHeaders)) {
      response.headers.set(k, v);
    }
    return response;
  } catch {
    // Algunos responses de Cloudflare son inmutables (assets estáticos, redirects)
    // Reconstruimos con los headers aplicados
    const newHeaders = new Headers(response.headers);
    for (const [k, v] of Object.entries(finalHeaders)) {
      newHeaders.set(k, v);
    }
    const body = [101, 204, 205, 304].includes(response.status) ? null : response.body;
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  }
});  