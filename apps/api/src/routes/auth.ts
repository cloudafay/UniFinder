// Auth Rotaları — Katı .edu.tr OTP Doğrulama + PBKDF2 + Refresh Token Rotasyonu
import { Hono } from 'hono';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { z } from 'zod';
import {
  LoginSchema,
  RefreshTokenSchema,
  RegisterCompleteSchema,
  RequestOtpSchema,
  VerifyOtpSchema,
  validateTurkishEduEmail,
} from '@unifinder/shared';
import { emailOtps, entitlements, likeRequests, notifications, profiles, refreshTokens, userBadges, users } from '../db/schema';
import {
  generateNumericOtp,
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  signAccessToken,
  timingSafeEqualHex,
  verifyPassword,
} from '../lib/crypto';
import { createDb } from '../db/client';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import { sendOtpEmail } from '../services/emailProvider';
import type { AppEnv } from '../types';

export const authRoutes = new Hono<AppEnv>();

function ensureDb(c: {
  env: AppEnv['Bindings'];
  get: (k: 'db') => AppEnv['Variables']['db'];
  set: (k: 'db', v: AppEnv['Variables']['db']) => void;
}) {
  const existing = c.get('db');
  if (existing) return existing;
  if (!c.env.DATABASE_URL) return null;
  const db = createDb(c.env.DATABASE_URL);
  c.set('db', db);
  return db;
}

const OTP_TTL_MS = 10 * 60 * 1000;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

async function issueSession(
  c: { env: AppEnv['Bindings']; get: (k: 'db') => AppEnv['Variables']['db'] },
  user: { id: string; email: string; universityDomain: string; role: 'student' | 'admin' },
) {
  const secret = c.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET yapılandırılmamış.');
  }
  const accessToken = await signAccessToken(
    { sub: user.id, email: user.email, uni: user.universityDomain, role: user.role },
    secret,
  );
  const rawRefresh = generateOpaqueToken(32);
  const tokenHash = await sha256Hex(rawRefresh);
  await c.get('db').insert(refreshTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return { accessToken, refreshToken: rawRefresh, expiresInSeconds: 900 };
}

authRoutes.post('/request-otp', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RequestOtpSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz istek.' }, 400);
  }

  const { email, purpose } = parsed.data;
  const validation = validateTurkishEduEmail(email);
  if (!validation.isValid || !validation.university) {
    return c.json({ error: validation.error ?? 'Yalnızca .edu.tr kabul edilir.' }, 400);
  }

  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const existing = await db.query.users.findFirst({ where: eq(users.email, validation.normalizedEmail) });
  if (purpose === 'register' && existing) {
    return c.json({ error: 'Bu .edu.tr e-postası zaten kayıtlı. Giriş yapabilirsin.' }, 409);
  }

  const code = generateNumericOtp();
  const codeHash = await sha256Hex(`${validation.normalizedEmail}:${purpose}:${code}`);

  await db.insert(emailOtps).values({
    email: validation.normalizedEmail,
    purpose,
    codeHash,
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  const mailResult = await sendOtpEmail(c.env, {
    to: validation.normalizedEmail,
    code,
    universityName: validation.university.name,
    purpose,
  });

  if (!mailResult.delivered) {
    return c.json({ error: 'Doğrulama kodu gönderilemedi. Lütfen tekrar deneyin.' }, 502);
  }

  return c.json({
    sent: true,
    university: validation.university,
    expiresInSeconds: 600,
    ...(c.env.APP_ENV === 'development' && mailResult.provider === 'console' ? { devOtpCode: code } : {}),
  });
});

authRoutes.post('/verify-otp', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = VerifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz kod.' }, 400);
  }

  const { email, code, purpose } = parsed.data;
  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const latestOtp = await db.query.emailOtps.findFirst({
    where: and(
      eq(emailOtps.email, email),
      eq(emailOtps.purpose, purpose),
      isNull(emailOtps.consumedAt),
      gt(emailOtps.expiresAt, new Date()),
    ),
    orderBy: [desc(emailOtps.createdAt)],
  });

  if (!latestOtp || latestOtp.attempts >= 5) {
    return c.json({ error: 'Kodun süresi doldu veya çok fazla hatalı deneme yapıldı.' }, 400);
  }

  const candidateHash = await sha256Hex(`${email}:${purpose}:${code}`);
  if (!timingSafeEqualHex(candidateHash, latestOtp.codeHash)) {
    await db
      .update(emailOtps)
      .set({ attempts: latestOtp.attempts + 1 })
      .where(eq(emailOtps.id, latestOtp.id));
    return c.json({ error: 'Doğrulama kodu hatalı.' }, 400);
  }

  const verificationToken = generateOpaqueToken(24);
  const verificationTokenHash = await sha256Hex(verificationToken);

  await db
    .update(emailOtps)
    .set({ verifiedAt: new Date(), verificationTokenHash })
    .where(eq(emailOtps.id, latestOtp.id));

  return c.json({ verified: true, verificationToken });
});

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RegisterCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Eksik veya hatalı kayıt bilgisi.' }, 400);
  }

  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const tokenHash = await sha256Hex(parsed.data.verificationToken);
  const otpRow = await db.query.emailOtps.findFirst({
    where: and(
      eq(emailOtps.verificationTokenHash, tokenHash),
      eq(emailOtps.purpose, 'register'),
      isNull(emailOtps.consumedAt),
      gt(emailOtps.expiresAt, new Date()),
    ),
  });

  if (!otpRow || !otpRow.verifiedAt) {
    return c.json({ error: 'E-posta doğrulama oturumu geçersiz veya süresi dolmuş.' }, 400);
  }

  const uniCheck = validateTurkishEduEmail(otpRow.email);
  if (!uniCheck.isValid || !uniCheck.university) {
    return c.json({ error: 'Geçersiz .edu.tr adresi.' }, 400);
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const todayStr = new Date().toISOString().slice(0, 10);

  const [createdUser] = await db
    .insert(users)
    .values({
      email: uniCheck.normalizedEmail,
      passwordHash,
      universityDomain: uniCheck.university.domain,
      emailVerifiedAt: new Date(),
    })
    .returning();

  if (!createdUser) {
    return c.json({ error: 'Kullanıcı oluşturulamadı.' }, 500);
  }

  await db.insert(profiles).values({
    userId: createdUser.id,
    fullName: parsed.data.fullName,
    birthDate: parsed.data.birthDate,
    gender: parsed.data.gender,
    universityDomain: uniCheck.university.domain,
    universityName: uniCheck.university.name,
    universityShortName: uniCheck.university.shortName,
    city: uniCheck.university.city,
    faculty: parsed.data.faculty,
    department: parsed.data.department,
    classYear: parsed.data.classYear,
    lat: uniCheck.university.lat,
    lng: uniCheck.university.lng,
  });

  await db.insert(entitlements).values({
    userId: createdUser.id,
    plan: 'free',
    monthlyBoostsRemaining: 1,
    dailyLikesUsed: 0,
    dailyLikesResetDate: todayStr,
  });

  await db.insert(userBadges).values({
    userId: createdUser.id,
    badgeKey: 'verified_edu',
  });

  await db.update(emailOtps).set({ consumedAt: new Date() }).where(eq(emailOtps.id, otpRow.id));

  const tokens = await issueSession(c, createdUser);
  return c.json(
    {
      user: {
        id: createdUser.id,
        email: createdUser.email,
        university: uniCheck.university,
      },
      ...tokens,
    },
    201,
  );
});

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz giriş bilgileri.' }, 400);
  }

  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
  if (!user || user.status !== 'active') {
    return c.json({ error: 'E-posta veya şifre hatalı.' }, 401);
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    return c.json({ error: 'E-posta veya şifre hatalı.' }, 401);
  }

  const tokens = await issueSession(c, user);
  return c.json({
    user: { id: user.id, email: user.email, universityDomain: user.universityDomain },
    ...tokens,
  });
});

authRoutes.post('/refresh', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RefreshTokenSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz yenileme belirteci.' }, 400);
  }

  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const hash = await sha256Hex(parsed.data.refreshToken);
  const existing = await db.query.refreshTokens.findFirst({
    where: and(
      eq(refreshTokens.tokenHash, hash),
      isNull(refreshTokens.revokedAt),
      gt(refreshTokens.expiresAt, new Date()),
    ),
  });

  if (!existing) {
    return c.json({ error: 'Oturum süresi dolmuş, lütfen yeniden giriş yapın.' }, 401);
  }

  // Rotasyon: eski token'ı iptal et, yeni çift üret
  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, existing.id));

  const user = await db.query.users.findFirst({ where: eq(users.id, existing.userId) });
  if (!user || user.status !== 'active') {
    return c.json({ error: 'Hesap aktif değil.' }, 401);
  }

  const tokens = await issueSession(c, user);
  return c.json(tokens);
});

authRoutes.post('/logout', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = RefreshTokenSchema.safeParse(body);
  if (parsed.success) {
    const db = ensureDb(c);
    if (db) {
      const hash = await sha256Hex(parsed.data.refreshToken);
      await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.tokenHash, hash));
    }
  }
  return c.json({ ok: true });
});

authRoutes.get('/me', requireAuth, dbMiddleware, async (c) => {
  const { sub } = c.get('authUser');
  const db = c.get('db');

  const [user, profile, pendingIncoming, unreadNotifs] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, sub) }),
    db.query.profiles.findFirst({ where: eq(profiles.userId, sub) }),
    db.query.likeRequests.findMany({
      where: and(eq(likeRequests.receiverId, sub), eq(likeRequests.status, 'pending')),
    }),
    db.query.notifications.findMany({
      where: and(eq(notifications.userId, sub), isNull(notifications.readAt)),
    }),
  ]);

  if (!user || !profile) {
    return c.json({ error: 'Hesap bulunamadı.' }, 404);
  }

  return c.json({
    user: {
      id: user.id,
      email: user.email,
      universityDomain: user.universityDomain,
      role: user.role,
    },
    profile,
    counts: {
      pendingRequests: pendingIncoming.length,
      unreadNotifications: unreadNotifs.length,
    },
  });
});

const ResetPasswordSchema = z.object({
  verificationToken: z.string().min(16),
  newPassword: z.string().min(8, 'Yeni şifre en az 8 karakter olmalı.').max(128),
});

authRoutes.post('/reset-password', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz şifre sıfırlama isteği.' }, 400);
  }

  const db = ensureDb(c);
  if (!db) return c.json({ error: 'DATABASE_URL yapılandırılmamış.' }, 503);
  const tokenHash = await sha256Hex(parsed.data.verificationToken);
  const otpRow = await db.query.emailOtps.findFirst({
    where: and(
      eq(emailOtps.verificationTokenHash, tokenHash),
      eq(emailOtps.purpose, 'reset_password'),
      isNull(emailOtps.consumedAt),
      gt(emailOtps.expiresAt, new Date()),
    ),
  });

  if (!otpRow || !otpRow.verifiedAt) {
    return c.json({ error: 'Şifre sıfırlama kodu geçersiz veya süresi dolmuş.' }, 400);
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.email, otpRow.email));
  await db.update(emailOtps).set({ consumedAt: new Date() }).where(eq(emailOtps.id, otpRow.id));

  return c.json({ ok: true });
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'Yeni şifre en az 8 karakter olmalı.').max(128),
});

authRoutes.post('/change-password', requireAuth, dbMiddleware, async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = ChangePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Geçersiz şifre.' }, 400);
  }

  const db = c.get('db');
  const user = await db.query.users.findFirst({ where: eq(users.id, sub) });
  if (!user) return c.json({ error: 'Kullanıcı bulunamadı.' }, 404);

  const ok = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!ok) return c.json({ error: 'Mevcut şifreniz hatalı.' }, 400);

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, sub));
  return c.json({ ok: true });
});
