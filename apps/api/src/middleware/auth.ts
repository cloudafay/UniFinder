import type { MiddlewareHandler } from 'hono';
import { createDb } from '../db/client';
import { verifyAccessToken } from '../lib/crypto';
import type { AppEnv } from '../types';

export const dbMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.get('db')) {
    const url = c.env.DATABASE_URL;
    if (!url) {
      return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
    }
    c.set('db', createDb(url));
  }
  await next();
};

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header('Authorization');
  const isWsUpgrade = c.req.header('Upgrade')?.toLowerCase() === 'websocket';
  const queryToken = isWsUpgrade ? c.req.query('token') : undefined;
  const token = header?.startsWith('Bearer ')
    ? header.slice('Bearer '.length).trim()
    : queryToken?.trim();

  if (!token) {
    return c.json({ error: 'Oturum gerekli.' }, 401);
  }

  const secret = c.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    return c.json({ error: 'Sunucu JWT yapılandırması eksik.' }, 500);
  }

  try {
    const payload = await verifyAccessToken(token, secret);
    c.set('authUser', payload);
    await next();
  } catch {
    return c.json({ error: 'Geçersiz veya süresi dolmuş oturum.' }, 401);
  }
};
