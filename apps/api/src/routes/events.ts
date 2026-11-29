// Kampüs Etkinlikleri Rotaları (CRUD + RSVP + Kontenjan Kontrolü + Rozet/XP)
import { Hono } from 'hono';
import { and, asc, desc, eq, gte, inArray } from 'drizzle-orm';
import { CreateEventSchema } from '@unifinder/shared';
import { campusEvents, eventParticipants, profiles, userBadges } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

export const eventRoutes = new Hono<AppEnv>();
eventRoutes.use('*', dbMiddleware, requireAuth);

eventRoutes.get('/', async (c) => {
  const { sub, uni } = c.get('authUser');
  const category = c.req.query('category');
  const campusOnly = c.req.query('campusOnly') === 'true';
  const db = c.get('db');

  const conditions = [gte(campusEvents.startsAt, new Date(Date.now() - 2 * 60 * 60 * 1000))];
  if (category) conditions.push(eq(campusEvents.category, category));
  if (campusOnly) conditions.push(eq(campusEvents.universityDomain, uni));

  const rows = await db.query.campusEvents.findMany({
    where: and(...conditions),
    orderBy: [asc(campusEvents.startsAt)],
    limit: 50,
  });

  if (rows.length === 0) return c.json({ events: [] });

  const eventIds = rows.map((e) => e.id);
  const creatorIds = Array.from(new Set(rows.map((e) => e.creatorId)));

  const [participants, creators] = await Promise.all([
    db.query.eventParticipants.findMany({ where: inArray(eventParticipants.eventId, eventIds) }),
    db.query.profiles.findMany({ where: inArray(profiles.userId, creatorIds) }),
  ]);

  const creatorMap = new Map(creators.map((p) => [p.userId, p]));

  return c.json({
    events: rows
      .filter((e) => !e.campusOnly || e.universityDomain === uni)
      .map((e) => {
        const eventParts = participants.filter((p) => p.eventId === e.id);
        return {
          ...e,
          participantCount: eventParts.length,
          isJoined: eventParts.some((p) => p.userId === sub),
          creator: creatorMap.get(e.creatorId) ?? null,
        };
      }),
  });
});

eventRoutes.post('/', async (c) => {
  const { sub, uni } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = CreateEventSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz etkinlik verisi.' }, 400);
  }

  const db = c.get('db');
  const [created] = await db
    .insert(campusEvents)
    .values({
      creatorId: sub,
      universityDomain: uni,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      locationName: parsed.data.locationName,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      startsAt: new Date(parsed.data.startsAt),
      endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
      maxParticipants: parsed.data.maxParticipants,
      campusOnly: parsed.data.campusOnly,
      coverImageUrl: parsed.data.coverImageUrl ?? null,
    })
    .returning();

  if (!created) return c.json({ error: 'Etkinlik oluşturulamadı.' }, 500);

  await db.insert(eventParticipants).values({ eventId: created.id, userId: sub }).onConflictDoNothing();
  await db.insert(userBadges).values({ userId: sub, badgeKey: 'event_host' }).onConflictDoNothing();

  return c.json({ event: created }, 201);
});

eventRoutes.get('/:id', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const eventRow = await db.query.campusEvents.findFirst({ where: eq(campusEvents.id, id) });
  if (!eventRow) return c.json({ error: 'Etkinlik bulunamadı.' }, 404);

  const parts = await db.query.eventParticipants.findMany({
    where: eq(eventParticipants.eventId, id),
    orderBy: [desc(eventParticipants.joinedAt)],
  });

  const userIds = parts.map((p) => p.userId);
  const partProfiles = userIds.length
    ? await db.query.profiles.findMany({ where: inArray(profiles.userId, userIds) })
    : [];

  return c.json({
    event: {
      ...eventRow,
      participantCount: parts.length,
      isJoined: parts.some((p) => p.userId === sub),
    },
    participants: partProfiles,
  });
});

eventRoutes.post('/:id/join', async (c) => {
  const { sub, uni } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const eventRow = await db.query.campusEvents.findFirst({ where: eq(campusEvents.id, id) });
  if (!eventRow) return c.json({ error: 'Etkinlik bulunamadı.' }, 404);
  if (eventRow.campusOnly && eventRow.universityDomain !== uni) {
    return c.json({ error: 'Bu etkinlik yalnızca ilgili üniversite öğrencilerine açıktır.' }, 403);
  }

  const parts = await db.query.eventParticipants.findMany({ where: eq(eventParticipants.eventId, id) });
  if (parts.some((p) => p.userId === sub)) {
    return c.json({ joined: true, participantCount: parts.length });
  }
  if (parts.length >= eventRow.maxParticipants) {
    return c.json({ error: 'Etkinlik kontenjanı doldu.' }, 409);
  }

  await db.insert(eventParticipants).values({ eventId: id, userId: sub }).onConflictDoNothing();
  return c.json({ joined: true, participantCount: parts.length + 1 });
});

eventRoutes.delete('/:id/leave', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  await c
    .get('db')
    .delete(eventParticipants)
    .where(and(eq(eventParticipants.eventId, id), eq(eventParticipants.userId, sub)));
  return c.json({ left: true });
});

eventRoutes.delete('/:id', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const eventRow = await db.query.campusEvents.findFirst({ where: eq(campusEvents.id, id) });
  if (!eventRow) return c.json({ error: 'Etkinlik bulunamadı.' }, 404);
  if (eventRow.creatorId !== sub) return c.json({ error: 'Yalnızca etkinliği oluşturan silebilir.' }, 403);

  await db.delete(campusEvents).where(eq(campusEvents.id, id));
  return c.json({ deleted: true });
});
