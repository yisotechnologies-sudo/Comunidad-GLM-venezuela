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
  return next();
});