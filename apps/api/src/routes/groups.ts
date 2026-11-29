// Kampüs Grup Sohbetleri (Güvenli Rol Kontrolü + Davet Kodu + Durable Objects WebSocket)
import { Hono } from 'hono';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { CreateGroupSchema, SendChatMessageSchema } from '@unifinder/shared';
import { campusGroups, groupMembers, groupMessages, profiles, userBadges } from '../db/schema';
import { generateOpaqueToken } from '../lib/crypto';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import type { AppEnv } from '../types';

const UpdateGroupSchema = z.object({
  name: z.string().trim().min(3).max(70).optional(),
  description: z.string().trim().max(300).optional(),
  isPublic: z.boolean().optional(),
  maxMembers: z.number().int().min(3).max(100).optional(),
});

const JoinGroupSchema = z.object({
  inviteCode: z.string().trim().max(32).optional(),
});

export const groupRoutes = new Hono<AppEnv>();
groupRoutes.use('*', dbMiddleware, requireAuth);

groupRoutes.get('/', async (c) => {
  const { sub, uni } = c.get('authUser');
  const db = c.get('db');

  const [myMemberships, publicGroups] = await Promise.all([
    db.query.groupMembers.findMany({ where: eq(groupMembers.userId, sub) }),
    db.query.campusGroups.findMany({
      where: eq(campusGroups.isPublic, true),
      orderBy: [desc(campusGroups.createdAt)],
      limit: 40,
    }),
  ]);

  const myGroupIds = myMemberships.map((m) => m.groupId);
  const myGroups = myGroupIds.length
    ? await db.query.campusGroups.findMany({ where: inArray(campusGroups.id, myGroupIds) })
    : [];

  const allGroupMap = new Map<string, typeof publicGroups[number]>();
  for (const g of [...myGroups, ...publicGroups]) {
    if (!g.campusOnly || g.universityDomain === uni || myGroupIds.includes(g.id)) {
      allGroupMap.set(g.id, g);
    }
  }

  const allIds = Array.from(allGroupMap.keys());
  const allMembers = allIds.length
    ? await db.query.groupMembers.findMany({ where: inArray(groupMembers.groupId, allIds) })
    : [];

  const myRoleMap = new Map(myMemberships.map((m) => [m.groupId, m.role]));

  return c.json({
    groups: Array.from(allGroupMap.values()).map((g) => ({
      ...g,
      memberCount: allMembers.filter((m) => m.groupId === g.id).length,
      isMember: myRoleMap.has(g.id),
      myRole: myRoleMap.get(g.id) ?? null,
    })),
  });
});

groupRoutes.post('/', async (c) => {
  const { sub, uni } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = CreateGroupSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz grup bilgileri.' }, 400);
  }

  const db = c.get('db');
  const inviteCode = generateOpaqueToken(4).toUpperCase();

  const [group] = await db
    .insert(campusGroups)
    .values({
      creatorId: sub,
      universityDomain: uni,
      name: parsed.data.name,
      description: parsed.data.description ?? '',
      category: parsed.data.category,
      isPublic: parsed.data.isPublic,
      campusOnly: parsed.data.campusOnly,
      inviteCode,
      maxMembers: parsed.data.maxMembers,
      avatarUrl: parsed.data.avatarUrl ?? null,
    })
    .returning();

  if (!group) return c.json({ error: 'Grup oluşturulamadı.' }, 500);

  await db.insert(groupMembers).values({ groupId: group.id, userId: sub, role: 'admin' });
  await db.insert(groupMessages).values({
    groupId: group.id,
    senderId: null,
    content: `"${group.name}" kampüs grubu oluşturuldu.`,
    messageType: 'system',
  });
  await db.insert(userBadges).values({ userId: sub, badgeKey: 'community_builder' }).onConflictDoNothing();

  return c.json({ group }, 201);
});

groupRoutes.post('/:id/join', async (c) => {
  const { sub, uni } = c.get('authUser');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));
  const parsed = JoinGroupSchema.safeParse(body);

  const db = c.get('db');
  const group = await db.query.campusGroups.findFirst({ where: eq(campusGroups.id, id) });
  if (!group) return c.json({ error: 'Grup bulunamadı.' }, 404);

  if (group.campusOnly && group.universityDomain !== uni) {
    return c.json({ error: 'Bu grup yalnızca ilgili üniversitenin öğrencilerine açıktır.' }, 403);
  }

  // Özel gruplar için geçerli davet kodu ZORUNLUDUR (v1'deki OR true açığı tamamen kapatıldı)
  if (!group.isPublic) {
    const provided = parsed.success ? parsed.data.inviteCode?.toUpperCase() : undefined;
    if (!provided || provided !== group.inviteCode) {
      return c.json({ error: 'Bu özel gruba katılmak için geçerli davet kodu gerekli.' }, 403);
    }
  }

  const members = await db.query.groupMembers.findMany({ where: eq(groupMembers.groupId, id) });
  if (members.some((m) => m.userId === sub)) {
    return c.json({ joined: true, memberCount: members.length });
  }
  if (members.length >= group.maxMembers) {
    return c.json({ error: 'Grup üye kapasitesi dolu.' }, 409);
  }

  await db.insert(groupMembers).values({ groupId: id, userId: sub, role: 'member' }).onConflictDoNothing();
  return c.json({ joined: true, memberCount: members.length + 1 });
});

groupRoutes.patch('/:id', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = UpdateGroupSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Geçersiz grup güncellemesi.' }, 400);

  const db = c.get('db');
  const membership = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });

  if (!membership || membership.role !== 'admin') {
    return c.json({ error: 'Grup ayarlarını yalnızca yöneticiler güncelleyebilir.' }, 403);
  }

  const [updated] = await db.update(campusGroups).set(parsed.data).where(eq(campusGroups.id, id)).returning();
  return c.json({ group: updated });
});

groupRoutes.post('/:id/leave', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  await db.delete(groupMembers).where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)));

  const remaining = await db.query.groupMembers.findMany({ where: eq(groupMembers.groupId, id) });
  if (remaining.length === 0) {
    await db.delete(campusGroups).where(eq(campusGroups.id, id));
  } else if (!remaining.some((m) => m.role === 'admin') && remaining[0]) {
    await db
      .update(groupMembers)
      .set({ role: 'admin' })
      .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, remaining[0].userId)));
  }

  return c.json({ left: true });
});

groupRoutes.delete('/:id', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const membership = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!membership || membership.role !== 'admin') {
    return c.json({ error: 'Grubu yalnızca yöneticiler silebilir.' }, 403);
  }

  await db.delete(campusGroups).where(eq(campusGroups.id, id));
  return c.json({ deleted: true });
});

groupRoutes.get('/:id/members', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const myMem = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!myMem) return c.json({ error: 'Üye listesini görmek için gruba katılmalısınız.' }, 403);

  const rows = await db.query.groupMembers.findMany({ where: eq(groupMembers.groupId, id) });
  const ids = rows.map((r) => r.userId);
  const profs = ids.length ? await db.query.profiles.findMany({ where: inArray(profiles.userId, ids) }) : [];
  const map = new Map(profs.map((p) => [p.userId, p]));

  return c.json({
    members: rows.map((r) => ({ ...r, profile: map.get(r.userId) ?? null })),
  });
});

groupRoutes.delete('/:id/members/:targetUserId', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const targetUserId = c.req.param('targetUserId');
  const db = c.get('db');

  const myMem = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!myMem || myMem.role !== 'admin') {
    return c.json({ error: 'Üye çıkarma yetkiniz yok.' }, 403);
  }

  await db.delete(groupMembers).where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, targetUserId)));
  return c.json({ removed: true });
});

groupRoutes.get('/:id/messages', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const myMem = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!myMem) return c.json({ error: 'Grup mesajlarına erişim yetkiniz yok.' }, 403);

  const msgs = await db.query.groupMessages.findMany({
    where: eq(groupMessages.groupId, id),
    orderBy: [desc(groupMessages.createdAt)],
    limit: 60,
  });

  return c.json({ messages: msgs.reverse() });
});

groupRoutes.post('/:id/messages', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = SendChatMessageSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Geçersiz mesaj.' }, 400);

  const db = c.get('db');
  const myMem = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!myMem) return c.json({ error: 'Gruba mesaj göndermek için üye olmalısınız.' }, 403);

  const [saved] = await db
    .insert(groupMessages)
    .values({
      groupId: id,
      senderId: sub,
      content: parsed.data.content,
      messageType: parsed.data.messageType === 'image' ? 'image' : 'text',
      mediaUrl: parsed.data.mediaUrl ?? null,
    })
    .returning();

  if (saved) {
    const sender = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
    const roomStub = c.env.CHAT_ROOMS.getByName(`group:${id}`);
    c.executionCtx.waitUntil(
      roomStub.broadcastServerEvent({
        type: 'message',
        ...saved,
        senderName: sender?.fullName ?? 'Öğrenci',
        clientTempId: parsed.data.clientTempId ?? null,
      }),
    );
  }

  return c.json({ message: saved }, 201);
});

groupRoutes.get('/:id/ws', async (c) => {
  const { sub } = c.get('authUser');
  const id = c.req.param('id');
  const db = c.get('db');

  const myMem = await db.query.groupMembers.findFirst({
    where: and(eq(groupMembers.groupId, id), eq(groupMembers.userId, sub)),
  });
  if (!myMem) return c.json({ error: 'Grup sohbet odasına erişim yok.' }, 403);

  const sender = await db.query.profiles.findFirst({ where: eq(profiles.userId, sub) });
  const stub = c.env.CHAT_ROOMS.getByName(`group:${id}`);

  const upgradeHeaders = new Headers(c.req.raw.headers);
  upgradeHeaders.set('X-UniFinder-User-Id', sub);
  upgradeHeaders.set('X-UniFinder-User-Name', sender?.fullName ?? 'Öğrenci');

  return stub.fetch(new Request(c.req.url, { headers: upgradeHeaders }));
});
