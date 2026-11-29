import { describe, expect, it } from 'vitest';
import {
  generateNumericOtp,
  hashPassword,
  sha256Hex,
  signAccessToken,
  timingSafeEqualHex,
  verifyAccessToken,
  verifyPassword,
} from './crypto';

describe('Web Crypto security helpers', () => {
  it('6 haneli sayısal OTP üretir', () => {
    const otp = generateNumericOtp();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it('PBKDF2-SHA256 ile şifreyi doğrular ve yanlış şifreyi reddeder', async () => {
    const hash = await hashPassword('KampusGuvenli2026!');
    expect(hash.startsWith('pbkdf2_sha256$100000$')).toBe(true);
    expect(await verifyPassword('KampusGuvenli2026!', hash)).toBe(true);
    expect(await verifyPassword('YanlisSifre', hash)).toBe(false);
  });

  it('constant-time SHA-256 karşılaştırması yapar', async () => {
    const a = await sha256Hex('unifinder-otp-123456');
    const b = await sha256Hex('unifinder-otp-123456');
    const c = await sha256Hex('unifinder-otp-999999');
    expect(timingSafeEqualHex(a, b)).toBe(true);
    expect(timingSafeEqualHex(a, c)).toBe(false);
  });

  it('JWT access token imzalar ve doğrular', async () => {
    const secret = 'test-super-secret-key-at-least-32-chars-long';
    const token = await signAccessToken(
      { sub: '11111111-1111-1111-1111-111111111111', email: 'ali@itu.edu.tr', uni: 'itu.edu.tr', role: 'student' },
      secret,
    );
    const decoded = await verifyAccessToken(token, secret);
    expect(decoded.email).toBe('ali@itu.edu.tr');
    expect(decoded.uni).toBe('itu.edu.tr');
    expect(decoded.role).toBe('student');
  });
});
