// Keşfet (Kampüs Rezonansı) & Onaylı Eşleşme (Like Request Inbox) Rotaları
import { Hono } from 'hono';
import { and, desc, eq, gt, inArray, ne, or } from 'drizzle-orm';
import {
  DiscoverFiltersSchema,
  RespondLikeRequestSchema,
  SendLikeRequestSchema,
  calculateCampusResonance,
} from '@unifinder/shared';
import {
  blockedUsers,
  eventParticipants,
  groupMembers,
  likeRequests,
  matches,
  messages,
  notifications,
  profilePrompts,
  profiles,
  userBadges,
} from '../db/schema';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import { sendPushToUser } from '../services/pushService';
import type { AppEnv } from '../types';

export const discoverRoutes = new Hono<AppEnv>();
discoverRoutes.use('/discover', requireAuth, dbMiddleware);
discoverRoutes.use('/likes', requireAuth, dbMiddleware);
discoverRoutes.use('/likes/*', requireAuth, dbMiddleware);

function computeAge(birthDate: string): number {
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return 20;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

discoverRoutes.post('/discover', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => ({}));
  const parsed = DiscoverFiltersSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz filtre.' }, 400);
  }

  const filters = parsed.data;
  const db = c.get('db');

  const [viewer, viewerPrompts, viewerEvents, viewerGroups, myLikes, myBlocks] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.profilePrompts.findMany({ where: eq(profilePrompts.userId, sub) }),
    db.query.eventParticipants.findMany({ where: eq(eventParticipants.userId, sub) }),
    db.query.groupMembers.findMany({ where: eq(groupMembers.userId, sub) }),
    db.query.likeRequests.findMany({ where: eq(likeRequests.senderId, sub) }),
    db.query.blockedUsers.findMany({
      where: or(eq(blockedUsers.blockerId, sub), eq(blockedUsers.blockedId, sub)),
    }),
  ]);

  if (!viewer) {
    return c.json({ error: 'Önce profilinizi oluşturmalısınız.' }, 404);
  }

  const excludedIds = new Set<string>([sub]);
  for (const l of myLikes) {
    if (l.status !== 'undone') excludedIds.add(l.receiverId);
  }
  for (const b of myBlocks) {
    excludedIds.add(b.blockerId === sub ? b.blockedId : b.blockerId);
  }

  const whereClauses = [eq(profiles.discoverVisible, true), ne(profiles.userId, sub)];
  if (filters.sameUniversityOnly) {
    whereClauses.push(eq(profiles.universityDomain, viewer.universityDomain));
  } else if (filters.universityDomain) {
    whereClauses.push(eq(profiles.universityDomain, filters.universityDomain));
  }
  if (filters.photoVerifiedOnly) {
    whereClauses.push(eq(profiles.isPhotoVerified, true));
  }

  const candidates = await db.query.profiles.findMany({
    where: and(...whereClauses),
    orderBy: [desc(profiles.isBoosted), desc(profiles.lastActiveAt)],
    limit: 80,
  });

  const eligible = candidates.filter((cand) => !excludedIds.has(cand.userId));
  const candidateIds = eligible.map((cnd) => cnd.userId);

  const [candPrompts, candEvents, candGroups, candBadges] = candidateIds.length
    ? await Promise.all([
        db.query.profilePrompts.findMany({ where: inArray(profilePrompts.userId, candidateIds) }),
        db.query.eventParticipants.findMany({ where: inArray(eventParticipants.userId, candidateIds) }),
        db.query.groupMembers.findMany({ where: inArray(groupMembers.userId, candidateIds) }),
        db.query.userBadges.findMany({ where: inArray(userBadges.userId, candidateIds) }),
      ])
    : [[], [], [], []];

  const viewerInput = {
    id: viewer.userId,
    universityDomain: viewer.universityDomain,
    universityShortName: viewer.universityShortName,
    faculty: viewer.faculty,
    department: viewer.department,
    lat: viewer.lat,
    lng: viewer.lng,
    interests: viewer.interests,
    vibeDna: viewer.vibeDna,
    musicProfile: viewer.musicProfile,
    promptIds: viewerPrompts.map((p) => p.promptId),
    joinedEventIds: viewerEvents.map((e) => e.eventId),
    joinedGroupIds: viewerGroups.map((g) => g.groupId),
  };

  const now = Date.now();
  const scored = eligible
    .map((cand) => {
      const age = computeAge(cand.birthDate);
      const prompts = candPrompts.filter((p) => p.userId === cand.userId);
      const resonance = calculateCampusResonance(viewerInput, {
        id: cand.userId,
        universityDomain: cand.universityDomain,
        universityShortName: cand.universityShortName,
        faculty: cand.faculty,
        department: cand.department,
        lat: cand.lat,
        lng: cand.lng,
        interests: cand.interests,
        vibeDna: cand.vibeDna,
        musicProfile: cand.musicProfile,
        promptIds: prompts.map((p) => p.promptId),
        joinedEventIds: candEvents.filter((e) => e.userId === cand.userId).map((e) => e.eventId),
        joinedGroupIds: candGroups.filter((g) => g.userId === cand.userId).map((g) => g.groupId),
      });

      const activeBoost = Boolean(cand.isBoosted && cand.boostExpiresAt && cand.boostExpiresAt.getTime() > now);
      return {
        profile: { ...cand, age, activeBoost },
        prompts,
        badges: candBadges.filter((b) => b.userId === cand.userId).map((b) => b.badgeKey),
        resonance,
      };
    })
    .filter((item) => {
      if (item.profile.age < filters.minAge || item.profile.age > filters.maxAge) return false;
      if (item.resonance.score < filters.minResonanceScore) return false;
      if (item.resonance.distanceKm !== null && item.resonance.distanceKm > filters.maxDistanceKm) return false;
      if (filters.hasMusicOnly && !item.profile.musicProfile?.anthem && !(item.profile.musicProfile?.topArtists.length)) {
        return false;
      }
      if (filters.department && !item.profile.department.toLowerCase().includes(filters.department.toLowerCase())) {
        return false;
      }
      if (filters.intents && filters.intents.length > 0) {
        const userIntents = item.profile.vibeDna?.campusIntents ?? [];
        if (!filters.intents.some((intent) => userIntents.includes(intent))) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.profile.activeBoost !== b.profile.activeBoost) return a.profile.activeBoost ? -1 : 1;
      return b.resonance.score - a.resonance.score;
    })
    .slice(0, filters.limit);

  return c.json({ items: scored, count: scored.length });
});

// Beğeni İsteği Gönderme (Onaylı Eşleşme Modeli)
discoverRoutes.post('/likes', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = SendLikeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz beğeni isteği.' }, 400);
  }

  const { targetUserId, action, targetSection, targetRefId, icebreakerNote } = parsed.data;
  if (targetUserId === sub) {
    return c.json({ error: 'Kendinize istek gönderemezsiniz.' }, 400);
  }

  const db = c.get('db');
  const [sender, receiver] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.profiles.findFirst({ where: eq(profiles.userId, targetUserId) }),
  ]);

  if (!sender || !receiver) {
    return c.json({ error: 'Kullanıcı profili bulunamadı.' }, 404);
  }

  const resonance = calculateCampusResonance(
    {
      id: sender.userId,
      universityDomain: sender.universityDomain,
      universityShortName: sender.universityShortName,
      faculty: sender.faculty,
      department: sender.department,
      lat: sender.lat,
      lng: sender.lng,
      interests: sender.interests,
      vibeDna: sender.vibeDna,
      musicProfile: sender.musicProfile,
    },
    {
      id: receiver.userId,
      universityDomain: receiver.universityDomain,
      universityShortName: receiver.universityShortName,
      faculty: receiver.faculty,
      department: receiver.department,
      lat: receiver.lat,
      lng: receiver.lng,
      interests: receiver.interests,
      vibeDna: receiver.vibeDna,
      musicProfile: receiver.musicProfile,
    },
  );

  const undoExpiresAt = new Date(Date.now() + 5_000);
  const status = action === 'pass' ? 'declined' : 'pending';

  const [requestRow] = await db
    .insert(likeRequests)
    .values({
      senderId: sub,
      receiverId: targetUserId,
      action,
      status,
      targetSection,
      targetRefId: targetRefId ?? null,
      icebreakerNote: icebreakerNote ?? null,
      resonanceScore: resonance.score,
      undoExpiresAt,
    })
    .onConflictDoUpdate({
      target: [likeRequests.senderId, likeRequests.receiverId],
      set: {
        action,
        status,
        targetSection,
        targetRefId: targetRefId ?? null,
        icebreakerNote: icebreakerNote ?? null,
        resonanceScore: resonance.score,
        undoExpiresAt,
        createdAt: new Date(),
      },
    })
    .returning();

  if (action === 'pass' || !requestRow) {
    return c.json({ request: requestRow, autoMatched: false });
  }

  // Karşı taraftan zaten bekleyen bir beğeni isteği varsa doğrudan eşleştir!
  const reciprocal = await db.query.likeRequests.findFirst({
    where: and(
      eq(likeRequests.senderId, targetUserId),
      eq(likeRequests.receiverId, sub),
      eq(likeRequests.status, 'pending'),
    ),
  });

  if (reciprocal && reciprocal.action !== 'pass') {
    const [u1, u2] = sub < targetUserId ? [sub, targetUserId] : [targetUserId, sub];
    const [matchRow] = await db
      .insert(matches)
      .values({
        user1Id: u1,
        user2Id: u2,
        sourceRequestId: requestRow.id,
        resonanceScore: resonance.score,
      })
      .onConflictDoNothing()
      .returning();

    await db
      .update(likeRequests)
      .set({ status: 'approved', respondedAt: new Date() })
      .where(inArray(likeRequests.id, [requestRow.id, reciprocal.id]));

    return c.json({ request: requestRow, autoMatched: true, match: matchRow ?? null }, 201);
  }

  // Karşı tarafa "Gelen İstek" bildirimi
  const [notif] = await db
    .insert(notifications)
    .values({
      userId: targetUserId,
      actorId: sub,
      type: 'like_request',
      title: action === 'super_signal' ? '⚡ Süper Kampüs Sinyali!' : '✨ Yeni Eşleşme İsteği',
      body: `${sender.fullName} (%${resonance.score} uyum) seninle tanışmak istiyor.`,
      payload: { requestId: requestRow.id, senderId: sub, resonanceScore: resonance.score },
    })
    .returning();

  if (notif) {
    const presenceStub = c.env.USER_PRESENCE.getByName(targetUserId);
    c.executionCtx.waitUntil(presenceStub.pushNotification(notif));
    c.executionCtx.waitUntil(
      sendPushToUser(db, {
        userId: targetUserId,
        title: notif.title,
        body: notif.body,
        data: { type: 'like_request', requestId: requestRow.id },
      }),
    );
  }

  return c.json({ request: requestRow, autoMatched: false }, 201);
});

// Gelen Beğeni İstekleri (Onay Kutusu)
discoverRoutes.get('/likes/incoming', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const pending = await db.query.likeRequests.findMany({
    where: and(eq(likeRequests.receiverId, sub), eq(likeRequests.status, 'pending')),
    orderBy: [desc(likeRequests.createdAt)],
    limit: 50,
  });

  if (pending.length === 0) {
    return c.json({ requests: [] });
  }

  const senderIds = pending.map((r) => r.senderId);
  const senderProfiles = await db.query.profiles.findMany({
    where: inArray(profiles.userId, senderIds),
  });
  const profileMap = new Map(senderProfiles.map((p) => [p.userId, p]));

  return c.json({
    requests: pending.map((req) => ({
      ...req,
      sender: profileMap.get(req.senderId) ?? null,
    })),
  });
});

// Gelen İsteği Onayla veya Reddet
discoverRoutes.post('/likes/respond', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = RespondLikeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz yanıt.' }, 400);
  }

  const { requestId, decision } = parsed.data;
  const db = c.get('db');
  const reqRow = await db.query.likeRequests.findFirst({
    where: and(
      eq(likeRequests.id, requestId),
      eq(likeRequests.receiverId, sub),
      eq(likeRequests.status, 'pending'),
    ),
  });

  if (!reqRow) {
    return c.json({ error: 'Bekleyen istek bulunamadı.' }, 404);
  }

  const newStatus = decision === 'approve' ? 'approved' : 'declined';
  await db
    .update(likeRequests)
    .set({ status: newStatus, respondedAt: new Date() })
    .where(eq(likeRequests.id, reqRow.id));

  if (decision === 'decline') {
    return c.json({ status: 'declined', match: null });
  }

  const [u1, u2] = reqRow.senderId < sub ? [reqRow.senderId, sub] : [sub, reqRow.senderId];
  const [createdMatch] = await db
    .insert(matches)
    .values({
      user1Id: u1,
      user2Id: u2,
      sourceRequestId: reqRow.id,
      resonanceScore: reqRow.resonanceScore,
      lastMessageAt: reqRow.icebreakerNote ? new Date() : null,
    })
    .onConflictDoNothing()
    .returning();

  const matchRow =
    createdMatch ??
    (await db.query.matches.findFirst({
      where: and(eq(matches.user1Id, u1), eq(matches.user2Id, u2)),
    }));

  // Eğer istekte buz kırıcı not varsa sohbetin ilk mesajı olarak ekle
  if (matchRow && reqRow.icebreakerNote) {
    await db.insert(messages).values({
      matchId: matchRow.id,
      senderId: reqRow.senderId,
      content: reqRow.icebreakerNote,
      messageType: 'icebreaker',
    });
  }

  // İlk Rezonans rozeti her iki kullanıcıya verilir
  await db
    .insert(userBadges)
    .values([
      { userId: reqRow.senderId, badgeKey: 'first_resonance' },
      { userId: sub, badgeKey: 'first_resonance' },
    ])
    .onConflictDoNothing();

  const approverProfile = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
  const [notif] = await db
    .insert(notifications)
    .values({
      userId: reqRow.senderId,
      actorId: sub,
      type: 'match',
      title: '🎉 Kampüs Eşleşmesi Onaylandı!',
      body: `${approverProfile?.fullName ?? 'Bir öğrenci'} isteğini onayladı. Sohbete başlayabilirsin!`,
      payload: { matchId: matchRow?.id, matchedUserId: sub },
    })
    .returning();

  if (notif) {
    c.executionCtx.waitUntil(c.env.USER_PRESENCE.getByName(reqRow.senderId).pushNotification(notif));
    c.executionCtx.waitUntil(
      sendPushToUser(db, {
        userId: reqRow.senderId,
        title: notif.title,
        body: notif.body,
        data: { type: 'match', matchId: matchRow?.id },
      }),
    );
  }

  return c.json({ status: 'approved', match: matchRow ?? null });
});

// 5 Saniye İçinde Atomik Geri Al (Undo)
discoverRoutes.post('/likes/undo', async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const latest = await db.query.likeRequests.findFirst({
    where: and(eq(likeRequests.senderId, sub), gt(likeRequests.undoExpiresAt, new Date())),
    orderBy: [desc(likeRequests.createdAt)],
  });

  if (!latest || latest.status === 'approved' || latest.status === 'undone') {
    return c.json({ error: 'Geri alınabilecek son işlem bulunamadı (5 saniye süresi dolmuş olabilir).' }, 400);
  }

  await db
    .update(likeRequests)
    .set({ status: 'undone', undoExpiresAt: null })
    .where(eq(likeRequests.id, latest.id));

  return c.json({ undone: true, restoredUserId: latest.receiverId });
});
