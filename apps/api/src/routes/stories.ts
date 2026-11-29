// 24 Saatlik Kampüs Hikayeleri Rotaları (CRUD + Görüntülenme + Emoji Tepki)
import { Hono } from 'hono';
import { and, desc, eq, gt, inArray, or } from 'drizzle-orm';
import { CreateStorySchema, StoryReactionSchema } from '@unifinder/shared';
import { blockedUsers, notifications, profiles, stories, storyReactions, storyViews } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

export const storyRoutes = new Hono<AppEnv>();
storyRoutes.use('*', dbMiddleware, requireAuth);

storyRoutes.get('/', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const [activeStories, blocks, myViews] = await Promise.all([
    db.query.stories.findMany({
      where: and(eq(stories.isActive, true), gt(stories.expiresAt, new Date())),
      orderBy: [desc(stories.createdAt)],
      limit: 100,
    }),
    db.query.blockedUsers.findMany({
      where: or(eq(blockedUsers.blockerId, sub), eq(blockedUsers.blockedId, sub)),
    }),
    db.query.storyViews.findMany({ where: eq(storyViews.viewerId, sub) }),
  ]);

  const blockedSet = new Set(blocks.map((b) => (b.blockerId === sub ? b.blockedId : b.blockerId)));
  const viewedSet = new Set(myViews.map((v) => v.storyId));

  const visible = activeStories.filter((s) => !blockedSet.has(s.userId));
  const userIds = Array.from(new Set(visible.map((s) => s.userId)));
  const storyIds = visible.map((s) => s.id);

  const [profs, reactions] = userIds.length
    ? await Promise.all([
        db.query.profiles.findMany({ where: inArray(profiles.userId, userIds) }),
        db.query.storyReactions.findMany({ where: inArray(storyReactions.storyId, storyIds) }),
      ])
    : [[], []];

  const profMap = new Map(profs.map((p) => [p.userId, p]));

  const grouped = new Map<
    string,
    {
      userId: string;
      userName: string;
      universityShortName: string;
      avatarUrl: string | null;
      hasUnviewed: boolean;
      stories: Array<typeof visible[number] & { viewed: boolean; reactions: { emoji: string; count: number }[] }>;
    }
  >();

  for (const s of visible) {
    const prof = profMap.get(s.userId);
    const viewed = viewedSet.has(s.id);
    const storyReacts = reactions.filter((r) => r.storyId === s.id);
    const counts = new Map<string, number>();
    for (const r of storyReacts) counts.set(r.emoji, (counts.get(r.emoji) ?? 0) + 1);

    const bucket = grouped.get(s.userId) ?? {
      userId: s.userId,
      userName: prof?.fullName ?? 'Öğrenci',
      universityShortName: prof?.universityShortName ?? 'Kampüs',
      avatarUrl: prof?.photos[0] ?? null,
      hasUnviewed: false,
      stories: [],
    };
    if (!viewed) bucket.hasUnviewed = true;
    bucket.stories.push({
      ...s,
      viewed,
      reactions: Array.from(counts.entries()).map(([emoji, count]) => ({ emoji, count })),
    });
    grouped.set(s.userId, bucket);
  }

  return c.json({ groups: Array.from(grouped.values()) });
});

storyRoutes.post('/', async (c) => {
  const { sub, uni } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = CreateStorySchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Geçersiz hikaye verisi.' }, 400);

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const [created] = await c
    .get('db')
    .insert(stories)
    .values({
      userId: sub,
      universityDomain: uni,
      imageUrl: parsed.data.imageUrl,
      caption: parsed.data.caption ?? null,
      expiresAt,
    })
    .returning();

  return c.json({ story: created }, 201);
});

storyRoutes.delete('/:id', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  await c.get('db').delete(stories).where(and(eq(stories.id, id), eq(stories.userId, sub)));
  return c.json({ deleted: true });
});

storyRoutes.post('/:id/view', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  await c
    .get('db')
    .insert(storyViews)
    .values({ storyId: id, viewerId: sub })
    .onConflictDoNothing();
  return c.json({ viewed: true });
});

storyRoutes.get('/:id/viewers', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const story = await db.query.stories.findFirst({ where: eq(stories.id, id) });
  if (!story || story.userId !== sub) {
    return c.json({ error: 'Görüntüleyenleri yalnızca hikaye sahibi görebilir.' }, 403);
  }

  const views = await db.query.storyViews.findMany({ where: eq(storyViews.storyId, id) });
  const ids = views.map((v) => v.viewerId);
  const profs = ids.length ? await db.query.profiles.findMany({ where: inArray(profiles.userId, ids) }) : [];

  return c.json({ count: views.length, viewers: profs });
});

storyRoutes.post('/:id/react', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = StoryReactionSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Geçersiz tepki emojisi.' }, 400);

  const db = c.get('db');
  const story = await db.query.stories.findFirst({ where: eq(stories.id, id) });
  if (!story) return c.json({ error: 'Hikaye bulunamadı.' }, 404);

  await db
    .insert(storyReactions)
    .values({ storyId: id, userId: sub, emoji: parsed.data.emoji })
    .onConflictDoUpdate({
      target: [storyReactions.storyId, storyReactions.userId],
      set: { emoji: parsed.data.emoji, createdAt: new Date() },
    });

  if (story.userId !== sub) {
    const actor = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
    await db.insert(notifications).values({
      userId: story.userId,
      actorId: sub,
      type: 'story_reaction',
      title: `${parsed.data.emoji} Hikayene Tepki`,
      body: `${actor?.fullName ?? 'Bir öğrenci'} hikayene ${parsed.data.emoji} tepkisi bıraktı.`,
      payload: { storyId: id, emoji: parsed.data.emoji },
    });
  }

  return c.json({ reacted: true, emoji: parsed.data.emoji });
});
