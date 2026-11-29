// 1-1 Sohbet & Durable Objects WebSocket Upgrade Rotaları
import { Hono } from 'hono';
import { and, desc, eq, inArray, isNull, ne, or } from 'drizzle-orm';
import { SendChatMessageSchema } from '@unifinder/shared';
import { matches, messages, notifications, profiles } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import { sendPushToUser } from '../services/pushService';
import type { AppEnv } from '../types';

export const chatRoutes = new Hono<AppEnv>();
chatRoutes.use('/matches', requireAuth, dbMiddleware);
chatRoutes.use('/matches/*', requireAuth, dbMiddleware);
chatRoutes.use('/ws/*', requireAuth, dbMiddleware);

chatRoutes.get('/matches', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const rows = await db.query.matches.findMany({
    where: and(eq(matches.isActive, true), or(eq(matches.user1Id, sub), eq(matches.user2Id, sub))),
    orderBy: [desc(matches.lastMessageAt), desc(matches.createdAt)],
    limit: 60,
  });

  if (rows.length === 0) return c.json({ matches: [] });

  const otherIds = rows.map((m) => (m.user1Id === sub ? m.user2Id : m.user1Id));
  const otherProfiles = await db.query.profiles.findMany({
    where: inArray(profiles.userId, otherIds),
  });
  const profileMap = new Map(otherProfiles.map((p) => [p.userId, p]));

  return c.json({
    matches: rows.map((m) => {
      const otherId = m.user1Id === sub ? m.user2Id : m.user1Id;
      return {
        ...m,
        otherUser: profileMap.get(otherId) ?? null,
      };
    }),
  });
});

chatRoutes.get('/matches/:matchId/messages', async (c) => {
  const { sub } = c.get('authUser');
  const matchId = c.req.param('matchId');
  const db = c.get('db');

  const matchRow = await db.query.matches.findFirst({
    where: and(
      eq(matches.id, matchId),
      eq(matches.isActive, true),
      or(eq(matches.user1Id, sub), eq(matches.user2Id, sub)),
    ),
  });

  if (!matchRow) {
    return c.json({ error: 'Sohbet bulunamadı.' }, 404);
  }

  const list = await db.query.messages.findMany({
    where: eq(messages.matchId, matchId),
    orderBy: [desc(messages.createdAt)],
    limit: 50,
  });

  return c.json({ messages: list.reverse() });
});

chatRoutes.post('/matches/:matchId/messages', async (c) => {
  const { sub } = c.get('authUser');
  const matchId = c.req.param('matchId');
  const body = await c.req.json().catch(() => null);
  const parsed = SendChatMessageSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz mesaj.' }, 400);
  }

  const db = c.get('db');
  const matchRow = await db.query.matches.findFirst({
    where: and(
      eq(matches.id, matchId),
      eq(matches.isActive, true),
      or(eq(matches.user1Id, sub), eq(matches.user2Id, sub)),
    ),
  });

  if (!matchRow) {
    return c.json({ error: 'Sohbet erişimi yok.' }, 403);
  }

  const [saved] = await db
    .insert(messages)
    .values({
      matchId,
      senderId: sub,
      content: parsed.data.content,
      messageType: parsed.data.messageType,
      mediaUrl: parsed.data.mediaUrl ?? null,
      storyId: parsed.data.storyId ?? null,
    })
    .returning();

  await db.update(matches).set({ lastMessageAt: new Date() }).where(eq(matches.id, matchId));

  if (saved) {
    const roomStub = c.env.CHAT_ROOMS.getByName(`match:${matchId}`);
    c.executionCtx.waitUntil(
      roomStub.broadcastServerEvent({
        type: 'message',
        ...saved,
        clientTempId: parsed.data.clientTempId ?? null,
      }),
    );

    const recipientId = matchRow.user1Id === sub ? matchRow.user2Id : matchRow.user1Id;
    const senderProfile = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
    const [notif] = await db
      .insert(notifications)
      .values({
        userId: recipientId,
        actorId: sub,
        type: 'message',
        title: senderProfile?.fullName ?? 'Yeni Mesaj',
        body: parsed.data.content.slice(0, 90),
        payload: { matchId, messageId: saved.id },
      })
      .returning();

    if (notif) {
      c.executionCtx.waitUntil(c.env.USER_PRESENCE.getByName(recipientId).pushNotification(notif));
      c.executionCtx.waitUntil(
        sendPushToUser(db, {
          userId: recipientId,
          title: senderProfile?.fullName ?? 'Yeni Mesaj',
          body: parsed.data.content.slice(0, 90),
          data: { type: 'message', matchId },
        }),
      );
    }
  }

  return c.json({ message: saved }, 201);
});

chatRoutes.post('/matches/:matchId/read', async (c) => {
  const { sub } = c.get('authUser');
  const matchId = c.req.param('matchId');
  const db = c.get('db');

  const now = new Date();
  await db
    .update(messages)
    .set({ readAt: now })
    .where(and(eq(messages.matchId, matchId), ne(messages.senderId, sub), isNull(messages.readAt)));

  const roomStub = c.env.CHAT_ROOMS.getByName(`match:${matchId}`);
  c.executionCtx.waitUntil(
    roomStub.broadcastServerEvent({
      type: 'read',
      userId: sub,
      readAt: now.toISOString(),
    }),
  );

  return c.json({ ok: true });
});

chatRoutes.delete('/matches/:matchId', async (c) => {
  const { sub } = c.get('authUser');
  const matchId = c.req.param('matchId');
  const db = c.get('db');

  await db
    .update(matches)
    .set({ isActive: false })
    .where(and(eq(matches.id, matchId), or(eq(matches.user1Id, sub), eq(matches.user2Id, sub))));

  return c.json({ unmatched: true });
});

chatRoutes.get('/ws/match/:matchId', async (c) => {
  const { sub } = c.get('authUser');
  const matchId = c.req.param('matchId');
  const db = c.get('db');

  const matchRow = await db.query.matches.findFirst({
    where: and(
      eq(matches.id, matchId),
      eq(matches.isActive, true),
      or(eq(matches.user1Id, sub), eq(matches.user2Id, sub)),
    ),
  });

  if (!matchRow) {
    return c.json({ error: 'Bu sohbet odasına erişim yetkiniz yok.' }, 403);
  }

  const senderProfile = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
  const stub = c.env.CHAT_ROOMS.getByName(`match:${matchId}`);

  const upgradeHeaders = new Headers(c.req.raw.headers);
  upgradeHeaders.set('X-UniFinder-User-Id', sub);
  upgradeHeaders.set('X-UniFinder-User-Name', senderProfile?.fullName ?? 'Öğrenci');

  return stub.fetch(new Request(c.req.url, { headers: upgradeHeaders }));
});

chatRoutes.get('/ws/presence', async (c) => {
  const { sub } = c.get('authUser');
  const stub = c.env.USER_PRESENCE.getByName(sub);
  return stub.fetch(c.req.raw);
});
