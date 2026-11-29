// Faz 5 Rotaları: Gamification, Private Selfie Doğrulama, Sunucu Kontrollü Boost, Takip, Ziyaretçiler, KVKK Export & Hesap Silme
import { Hono } from 'hono';
import { and, desc, eq, gt, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { BADGE_CATALOG, SubmitVerificationSchema } from '@unifinder/shared';
import {
  dailyTasks,
  entitlements,
  follows,
  likeRequests,
  matches,
  profilePrompts,
  profiles,
  profileViews,
  refreshTokens,
  userBadges,
  users,
  verificationRequests,
} from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

export const socialRoutes = new Hono<AppEnv>();
socialRoutes.use('/gamification/*', requireAuth, dbMiddleware);
socialRoutes.use('/verification/*', requireAuth, dbMiddleware);
socialRoutes.use('/boost/*', requireAuth, dbMiddleware);
socialRoutes.use('/follows/*', requireAuth, dbMiddleware);
socialRoutes.use('/profile-views', requireAuth, dbMiddleware);
socialRoutes.use('/account', requireAuth, dbMiddleware);
socialRoutes.use('/account/*', requireAuth, dbMiddleware);

const DAILY_TASK_TEMPLATES = [
  { taskType: 'discover_review', target: 5, xpReward: 30 },
  { taskType: 'send_signal', target: 2, xpReward: 40 },
  { taskType: 'chat_message', target: 3, xpReward: 35 },
  { taskType: 'campus_story', target: 1, xpReward: 45 },
] as const;

function todayDateKey(): string {
  // Türkiye saati (UTC+3) bazlı gün anahtarı
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// 1. Gamification: Günlük Görevler, Rozetler, XP & Seviye
socialRoutes.get('/gamification/summary', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');
  const taskDate = todayDateKey();

  let tasks = await db.query.dailyTasks.findMany({
    where: and(eq(dailyTasks.userId, sub), eq(dailyTasks.taskDate, taskDate)),
  });

  if (tasks.length === 0) {
    tasks = await db
      .insert(dailyTasks)
      .values(
        DAILY_TASK_TEMPLATES.map((t) => ({
          userId: sub,
          taskType: t.taskType,
          target: t.target,
          current: 0,
          xpReward: t.xpReward,
          taskDate,
        })),
      )
      .onConflictDoNothing()
      .returning();
  }

  const [profile, badges] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.userBadges.findMany({ where: eq(userBadges.userId, sub) }),
  ]);

  return c.json({
    xpPoints: profile?.xpPoints ?? 0,
    level: profile?.level ?? 1,
    streakDays: profile?.streakDays ?? 0,
    tasks,
    earnedBadgeKeys: badges.map((b) => b.badgeKey),
    catalog: BADGE_CATALOG,
  });
});

socialRoutes.post('/gamification/tasks/:taskType/progress', async (c) => {
  const { sub } = c.get('authUser');
  const taskType = c.req.param('taskType');
  const db = c.get('db');
  const taskDate = todayDateKey();

  const task = await db.query.dailyTasks.findFirst({
    where: and(
      eq(dailyTasks.userId, sub),
      eq(dailyTasks.taskDate, taskDate),
      eq(dailyTasks.taskType, taskType),
    ),
  });
  if (!task || task.completedAt) {
    return c.json({ updated: false, task });
  }

  const nextCurrent = Math.min(task.target, task.current + 1);
  const completedNow = nextCurrent >= task.target;

  const [updated] = await db
    .update(dailyTasks)
    .set({ current: nextCurrent, completedAt: completedNow ? new Date() : null })
    .where(eq(dailyTasks.id, task.id))
    .returning();

  let newLevel: number | undefined;
  if (completedNow) {
    const prof = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
    const nextXp = (prof?.xpPoints ?? 0) + task.xpReward;
    newLevel = Math.floor(nextXp / 150) + 1;
    await db
      .update(profiles)
      .set({ xpPoints: nextXp, level: newLevel })
      .where(eq(profiles.userId, sub));
  }

  return c.json({ updated: true, completedNow, newLevel, task: updated });
});

// 2. Private Selfie Fotoğraf Doğrulama (Public URL değil private key + Admin moderasyon)
socialRoutes.get('/verification/status', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');
  const [profile, latest] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.verificationRequests.findFirst({
      where: eq(verificationRequests.userId, sub),
      orderBy: [desc(verificationRequests.createdAt)],
    }),
  ]);

  return c.json({
    isPhotoVerified: profile?.isPhotoVerified ?? false,
    latestRequest: latest ?? null,
  });
});

socialRoutes.post('/verification/submit', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = SubmitVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz doğrulama isteği.' }, 400);
  }

  const [created] = await c
    .get('db')
    .insert(verificationRequests)
    .values({
      userId: sub,
      poseType: parsed.data.poseType,
      privateStorageKey: parsed.data.privateStorageKey,
      status: 'pending',
    })
    .returning();

  return c.json({ request: created }, 201);
});

const ReviewVerificationSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  rejectionReason: z.string().max(240).optional(),
});

socialRoutes.post('/verification/:id/review', async (c) => {
  const auth = c.get('authUser');
  if (auth.role !== 'admin') {
    return c.json({ error: 'Bu işlem yalnızca yönetici moderasyonu için açıktır.' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = ReviewVerificationSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Geçersiz karar.' }, 400);

  const db = c.get('db');
  const reqRow = await db.query.verificationRequests.findFirst({ where: eq(verificationRequests.id, id) });
  if (!reqRow) return c.json({ error: 'Talep bulunamadı.' }, 404);

  await db
    .update(verificationRequests)
    .set({
      status: parsed.data.decision,
      rejectionReason: parsed.data.rejectionReason ?? null,
      reviewedAt: new Date(),
    })
    .where(eq(verificationRequests.id, id));

  if (parsed.data.decision === 'approved') {
    await db.update(profiles).set({ isPhotoVerified: true }).where(eq(profiles.userId, reqRow.userId));
    await db.insert(userBadges).values({ userId: reqRow.userId, badgeKey: 'photo_verified' }).onConflictDoNothing();
  }

  return c.json({ ok: true });
});

// 3. Sunucu Kontrollü Boost & Plan Durumu (İstemciden ücretsiz abonelik bypass KAPALI)
socialRoutes.get('/boost/status', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');
  const [ent, prof] = await Promise.all([
    db.query.entitlements.findFirst({ where: eq(entitlements.userId, sub) }),
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
  ]);

  const now = Date.now();
  const isActive = Boolean(prof?.isBoosted && prof.boostExpiresAt && prof.boostExpiresAt.getTime() > now);

  return c.json({
    plan: ent?.plan ?? 'free',
    monthlyBoostsRemaining: ent?.monthlyBoostsRemaining ?? 1,
    isActive,
    expiresAt: isActive ? prof?.boostExpiresAt?.toISOString() ?? null : null,
  });
});

socialRoutes.post('/boost/activate', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const ent = await db.query.entitlements.findFirst({ where: eq(entitlements.userId, sub) });
  if (!ent || ent.monthlyBoostsRemaining <= 0) {
    return c.json({ error: 'Bu ay için kalan Boost hakkın bulunmuyor.' }, 403);
  }

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await db
    .update(entitlements)
    .set({ monthlyBoostsRemaining: ent.monthlyBoostsRemaining - 1, updatedAt: new Date() })
    .where(eq(entitlements.userId, sub));

  await db
    .update(profiles)
    .set({ isBoosted: true, boostExpiresAt: expiresAt })
    .where(eq(profiles.userId, sub));

  return c.json({
    activated: true,
    expiresAt: expiresAt.toISOString(),
    monthlyBoostsRemaining: ent.monthlyBoostsRemaining - 1,
  });
});

// 4. Takip & Profil Ziyaretçileri
socialRoutes.post('/follows/:targetUserId', async (c) => {
  const { sub } = c.get('authUser');
  const targetUserId = c.req.param('targetUserId');
  if (targetUserId === sub) return c.json({ error: 'Kendinizi takip edemezsiniz.' }, 400);

  await c
    .get('db')
    .insert(follows)
    .values({ followerId: sub, followingId: targetUserId })
    .onConflictDoNothing();
  return c.json({ following: true });
});

socialRoutes.delete('/follows/:targetUserId', async (c) => {
  const { sub } = c.get('authUser');
  const targetUserId = c.req.param('targetUserId');
  await c
    .get('db')
    .delete(follows)
    .where(and(eq(follows.followerId, sub), eq(follows.followingId, targetUserId)));
  return c.json({ following: false });
});

socialRoutes.get('/profile-views', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const views = await db.query.profileViews.findMany({
    where: and(eq(profileViews.profileUserId, sub), gt(profileViews.viewedAt, since)),
    orderBy: [desc(profileViews.viewedAt)],
    limit: 50,
  });

  const viewerIds = Array.from(new Set(views.map((v) => v.viewerId)));
  const profs = viewerIds.length
    ? await db.query.profiles.findMany({ where: inArray(profiles.userId, viewerIds) })
    : [];

  return c.json({ totalLast30Days: views.length, viewers: profs });
});

// 5. KVKK Veri Dışa Aktarma & Hesap Silme
socialRoutes.get('/account/export', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const [user, profile, prompts, badges, sentLikes, userMatches] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, sub) }),
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.profilePrompts.findMany({ where: eq(profilePrompts.userId, sub) }),
    db.query.userBadges.findMany({ where: eq(userBadges.userId, sub) }),
    db.query.likeRequests.findMany({ where: eq(likeRequests.senderId, sub) }),
    db.query.matches.findMany({ where: eq(matches.user1Id, sub) }),
  ]);

  return c.json({
    exportedAt: new Date().toISOString(),
    kvkkNotice: 'UniFinder KVKK Madde 11 kapsamında kişisel veri arşivinizdir.',
    account: user ? { id: user.id, email: user.email, universityDomain: user.universityDomain, createdAt: user.createdAt } : null,
    profile,
    prompts,
    badges,
    sentLikeCount: sentLikes.length,
    matchCount: userMatches.length,
  });
});

socialRoutes.delete('/account', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.userId, sub));
  await db.delete(users).where(eq(users.id, sub));

  return c.json({ deleted: true });
});
