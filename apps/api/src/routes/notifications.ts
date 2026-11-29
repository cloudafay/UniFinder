// Bildirim Merkezi & Expo Push Token Yönetimi
import { Hono } from 'hono';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { notifications, pushTokens } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

const RegisterPushTokenSchema = z.object({
  expoPushToken: z.string().min(10).max(200),
  platform: z.enum(['ios', 'android']),
});

export const notificationRoutes = new Hono<AppEnv>();
notificationRoutes.use('/notifications', requireAuth, dbMiddleware);
notificationRoutes.use('/notifications/*', requireAuth, dbMiddleware);
notificationRoutes.use('/push-tokens', requireAuth, dbMiddleware);

notificationRoutes.get('/notifications', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const items = await db.query.notifications.findMany({
    where: eq(notifications.userId, sub),
    orderBy: [desc(notifications.createdAt)],
    limit: 50,
  });

  const unreadCount = items.filter((n) => !n.readAt).length;
  return c.json({ notifications: items, unreadCount });
});

notificationRoutes.post('/notifications/:id/read', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');

  await c
    .get('db')
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, sub)));

  return c.json({ ok: true });
});

notificationRoutes.post('/notifications/read-all', async (c) => {
  const { sub } = c.get('authUser');

  await c
    .get('db')
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, sub), isNull(notifications.readAt)));

  return c.json({ ok: true });
});

notificationRoutes.post('/push-tokens', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = RegisterPushTokenSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz bildirim belirteci.' }, 400);
  }

  await c
    .get('db')
    .insert(pushTokens)
    .values({
      userId: sub,
      expoPushToken: parsed.data.expoPushToken,
      platform: parsed.data.platform,
    })
    .onConflictDoUpdate({
      target: pushTokens.expoPushToken,
      set: { userId: sub, platform: parsed.data.platform, updatedAt: new Date() },
    });

  return c.json({ registered: true });
});

notificationRoutes.delete('/push-tokens', async (c) => {
  const { sub } = c.get('authUser');
  const token = c.req.query('token');
  if (token) {
    await c
      .get('db')
      .delete(pushTokens)
      .where(and(eq(pushTokens.userId, sub), eq(pushTokens.expoPushToken, token)));
  }
  return c.json({ ok: true });
});
