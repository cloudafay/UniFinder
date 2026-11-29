import { describe, expect, it } from 'vitest';
import { app } from './app';
import { signAccessToken } from './lib/crypto';
import type { AppBindings } from './types';

const TEST_JWT_SECRET = 'test-jwt-secret-key-at-least-32-chars-long';

const TEST_ENV = {
  APP_ENV: 'development',
  EMAIL_PROVIDER: 'console',
  DATABASE_URL: '',
  JWT_SECRET: TEST_JWT_SECRET,
} as unknown as AppBindings;

function req(path: string, init?: RequestInit) {
  return app.fetch(new Request(`http://localhost${path}`, init), TEST_ENV);
}

describe('UniFinder v2 API — Sağlık, Katalog & Doğrulama Rotaları', () => {
  it('GET /health servisin ayakta olduğunu döner', async () => {
    const res = await req('/health');
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok: boolean; service: string; version: string };
    expect(data.ok).toBe(true);
    expect(data.service).toBe('unifinder-api');
    expect(data.version).toBe('2.0.0');
  });

  it('GET /v1/catalog/universities arama ve tam liste döner', async () => {
    const allRes = await req('/v1/catalog/universities');
    expect(allRes.status).toBe(200);
    const all = (await allRes.json()) as { count: number; universities: unknown[] };
    expect(all.count).toBeGreaterThanOrEqual(45);

    const searchRes = await req('/v1/catalog/universities?q=itu');
    expect(searchRes.status).toBe(200);
    const search = (await searchRes.json()) as {
      universities: Array<{ domain: string; shortName: string }>;
    };
    expect(search.universities.some((u) => u.domain === 'itu.edu.tr')).toBe(true);
  });

  it('GET /v1/catalog/campus tüm kampüs katalog listelerini döner', async () => {
    const res = await req('/v1/catalog/campus');
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      faculties: unknown[];
      prompts: unknown[];
      eventCategories: unknown[];
      groupCategories: unknown[];
    };
    expect(data.faculties.length).toBeGreaterThan(5);
    expect(data.prompts.length).toBeGreaterThanOrEqual(8);
    expect(data.eventCategories.length).toBeGreaterThanOrEqual(4);
    expect(data.groupCategories.length).toBeGreaterThanOrEqual(4);
  });

  it('GET /v1/bilinmeyen-yol wildcard middleware sızması olmadan 404 döner', async () => {
    const res = await req('/v1/bilinmeyen-yol');
    expect(res.status).toBe(404);
  });
});

describe('UniFinder v2 API — Katı .edu.tr ve Müzik Girdi Korumaları', () => {
  it('POST /v1/auth/request-otp .edu.tr olmayan ve sahte domainleri 400 ile reddeder', async () => {
    const invalidEmails = [
      'student@gmail.com',
      'student@itu.edu.tr.evil.com',
      'student@fake-edu.com',
      'not-an-email',
    ];

    for (const email of invalidEmails) {
      const res = await req('/v1/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'register' }),
      });
      expect(res.status, `Beklenen 400 (${email})`).toBe(400);
    }
  });

  it('POST /v1/auth/login kısa şifre veya geçersiz e-postayı 400 ile reddeder', async () => {
    const res = await req('/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ali@gmail.com', password: '123' }),
    });
    expect(res.status).toBe(400);
  });

  it('GET /v1/music uç noktaları kısa sorgu ve geçersiz Spotify linkini güvenli yönetir', async () => {
    const shortTracks = await req('/v1/music/tracks?q=a');
    expect(shortTracks.status).toBe(200);
    expect((await shortTracks.json()) as { tracks: unknown[] }).toEqual({ tracks: [] });

    const badSpotify = await req('/v1/music/spotify-link?url=https://evil.example.com/track/1');
    expect(badSpotify.status).toBe(400);
  });
});

describe('UniFinder v2 API — Yetkilendirme Korumaları (401 Önce Çalışır)', () => {
  const protectedEndpoints: Array<[string, string]> = [
    ['GET', '/v1/auth/me'],
    ['GET', '/v1/profiles/me'],
    ['POST', '/v1/discover'],
    ['POST', '/v1/likes'],
    ['GET', '/v1/likes/incoming'],
    ['POST', '/v1/likes/respond'],
    ['POST', '/v1/likes/undo'],
    ['GET', '/v1/matches'],
    ['GET', '/v1/events'],
    ['GET', '/v1/groups'],
    ['GET', '/v1/stories'],
    ['GET', '/v1/notifications'],
    ['GET', '/v1/gamification/summary'],
    ['GET', '/v1/verification/status'],
    ['GET', '/v1/boost/status'],
    ['GET', '/v1/account/export'],
    ['DELETE', '/v1/account'],
    ['GET', '/v1/safety/blocked'],
    ['POST', '/v1/media/sign'],
  ];

  it('oturumu olmayan tüm korumalı uç noktalar DB kontrolünden önce 401 döner', async () => {
    for (const [method, path] of protectedEndpoints) {
      const res = await req(path, { method });
      expect(res.status, `${method} ${path} için 401 bekleniyordu`).toBe(401);
    }
  });

  it('bozuk JWT ile gelen istekler 401 ile reddedilir', async () => {
    const res = await req('/v1/discover', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer invalid.jwt.token',
        'Content-Type': 'application/json',
      },
      body: '{}',
    });
    expect(res.status).toBe(401);
  });

  it('geçerli JWT doğrulamayı geçer ve DB katmanına ulaşır', async () => {
    const token = await signAccessToken(
      { sub: 'usr-test-1', email: 'test@itu.edu.tr', uni: 'itu.edu.tr', role: 'student' },
      TEST_JWT_SECRET,
    );
    const res = await req('/v1/profiles/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    // JWT geçerli olduğu için 401 değil, test ortamında DATABASE_URL boş olduğundan 503 beklenir.
    expect(res.status).toBe(503);
  });
});
