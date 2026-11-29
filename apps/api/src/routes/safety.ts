// Güvenlik & Moderasyon Rotaları (Engelleme, Sessize Alma, Şikayet)
import { Hono } from 'hono';
import { and, eq, inArray, or } from 'drizzle-orm';
import { ReportUserSchema } from '@unifinder/shared';
import { blockedUsers, matches, mutedUsers, profiles, reports } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

export const safetyRoutes = new Hono<AppEnv>();
safetyRoutes.use('*', dbMiddleware, requireAuth);

safetyRoutes.get('/blocked', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const rows = await db.query.blockedUsers.findMany({
    where: eq(blockedUsers.blockerId, sub),
  });
  if (rows.length === 0) return c.json({ blocked: [] });

  const ids = rows.map((r) => r.blockedId);
  const profs = await db.query.profiles.findMany({ where: inArray(profiles.userId, ids) });
  const map = new Map(profs.map((p) => [p.userId, p]));

  return c.json({
    blocked: rows.map((r) => ({
      userId: r.blockedId,
      blockedAt: r.createdAt,
      profile: map.get(r.blockedId) ?? null,
    })),
  });
});

safetyRoutes.post('/block/:userId', async (c) => {
  const { sub } = c.get('authUser');
  const targetId = c.req.param('userId');
  if (targetId === sub) return c.json({ error: 'Kendinizi engelleyemezsiniz.' }, 400);

  const db = c.get('db');
  await db
    .insert(blockedUsers)
    .values({ blockerId: sub, blockedId: targetId })
    .onConflictDoNothing();

  // Aktif eşleşme varsa pasifleştir
  const [u1, u2] = sub < targetId ? [sub, targetId] : [targetId, sub];
  await db
    .update(matches)
    .set({ isActive: false })
    .where(and(eq(matches.user1Id, u1), eq(matches.user2Id, u2)));

  return c.json({ blocked: true });
});

safetyRoutes.delete('/block/:userId', async (c) => {
  const { sub } = c.get('authUser');
  const targetId = c.req.param('userId');
  await c
    .get('db')
    .delete(blockedUsers)
    .where(and(eq(blockedUsers.blockerId, sub), eq(blockedUsers.blockedId, targetId)));
  return c.json({ unblocked: true });
});

safetyRoutes.post('/mute/:userId', async (c) => {
  const { sub } = c.get('authUser');
  const targetId = c.req.param('userId');
  await c
    .get('db')
    .insert(mutedUsers)
    .values({ muterId: sub, mutedId: targetId })
    .onConflictDoNothing();
  return c.json({ muted: true });
});

safetyRoutes.delete('/mute/:userId', async (c) => {
  const { sub } = c.get('authUser');
  const targetId = c.req.param('userId');
  await c
    .get('db')
    .delete(mutedUsers)
    .where(and(eq(mutedUsers.muterId, sub), eq(mutedUsers.mutedId, targetId)));
  return c.json({ unmuted: true });
});

safetyRoutes.post('/report', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = ReportUserSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz şikayet formu.' }, 400);
  }
  if (parsed.data.reportedUserId === sub) {
    return c.json({ error: 'Kendinizi şikayet edemezsiniz.' }, 400);
  }

  const [created] = await c
    .get('db')
    .insert(reports)
    .values({
      reporterId: sub,
      reportedUserId: parsed.data.reportedUserId,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
    })
    .returning();

  // Ayrıca çift taraflı aktif eşleşmeyi kontrol et (opsiyonel otomatik güvenlik)
  const existingBlocks = await c.get('db').query.blockedUsers.findFirst({
    where: or(
      and(eq(blockedUsers.blockerId, sub), eq(blockedUsers.blockedId, parsed.data.reportedUserId)),
    ),
  });

  return c.json({ report: created, alreadyBlocked: Boolean(existingBlocks) }, 201);
});
