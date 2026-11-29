// Profil Rotaları — Kendi profilini getirme/güncelleme, Prompt/Müzik/Vibe DNA ve başkasının profilini görüntüleme
import { Hono } from 'hono';
import { and, eq, or } from 'drizzle-orm';
import { UpdateProfileSchema } from '@unifinder/shared';
import { blockedUsers, profilePrompts, profiles, profileViews, userBadges } from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

export const profileRoutes = new Hono<AppEnv>();
profileRoutes.use('*', dbMiddleware, requireAuth);

profileRoutes.get('/me', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const [profile, prompts, badges] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.profilePrompts.findMany({ where: eq(profilePrompts.userId, sub) }),
    db.query.userBadges.findMany({ where: eq(userBadges.userId, sub) }),
  ]);

  if (!profile) {
    return c.json({ error: 'Profil bulunamadı.' }, 404);
  }

  return c.json({
    profile,
    prompts,
    badges: badges.map((b) => b.badgeKey),
  });
});

profileRoutes.patch('/me', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz profil verisi.' }, 400);
  }

  const db = c.get('db');
  const { prompts, ...profileFields } = parsed.data;

  const existing = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
  if (!existing) {
    return c.json({ error: 'Profil bulunamadı.' }, 404);
  }

  const nextPhotos = profileFields.photos ?? existing.photos;
  const nextVibe = profileFields.vibeDna ?? existing.vibeDna;
  const nextInterests = profileFields.interests ?? existing.interests;
  const onboardingCompleted = nextPhotos.length >= 1 && Boolean(nextVibe) && nextInterests.length >= 2;

  const [updated] = await db
    .update(profiles)
    .set({
      ...profileFields,
      onboardingCompleted: existing.onboardingCompleted || onboardingCompleted,
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, sub))
    .returning();

  if (prompts) {
    await db.delete(profilePrompts).where(eq(profilePrompts.userId, sub));
    if (prompts.length > 0) {
      await db.insert(profilePrompts).values(
        prompts.map((p) => ({
          userId: sub,
          promptId: p.promptId,
          answer: p.answer,
        })),
      );
    }
  }

  // Müzik Ruhu rozeti otomatik kazanımı
  const music = profileFields.musicProfile ?? existing.musicProfile;
  if (music?.anthem && music.topArtists.length >= 3) {
    await db
      .insert(userBadges)
      .values({ userId: sub, badgeKey: 'music_soul' })
      .onConflictDoNothing();
  }

  return c.json({ profile: updated });
});

profileRoutes.get('/:userId', async (c) => {
  const { sub } = c.get('authUser');
  const targetUserId = c.req.param('userId');
  const db = c.get('db');

  if (targetUserId !== sub) {
    const blocked = await db.query.blockedUsers.findFirst({
      where: or(
        and(eq(blockedUsers.blockerId, sub), eq(blockedUsers.blockedId, targetUserId)),
        and(eq(blockedUsers.blockerId, targetUserId), eq(blockedUsers.blockedId, sub)),
      ),
    });
    if (blocked) {
      return c.json({ error: 'Profil görüntülenemiyor.' }, 404);
    }
  }

  const [profile, prompts, badges] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, targetUserId) }),
    db.query.profilePrompts.findMany({ where: eq(profilePrompts.userId, targetUserId) }),
    db.query.userBadges.findMany({ where: eq(userBadges.userId, targetUserId) }),
  ]);

  if (!profile) {
    return c.json({ error: 'Profil bulunamadı.' }, 404);
  }

  if (targetUserId !== sub) {
    c.executionCtx.waitUntil(
      db.insert(profileViews).values({ profileUserId: targetUserId, viewerId: sub }),
    );
  }

  return c.json({
    profile,
    prompts,
    badges: badges.map((b) => b.badgeKey),
  });
});
