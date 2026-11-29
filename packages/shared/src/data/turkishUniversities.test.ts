import { describe, expect, it } from 'vitest';
import {
  searchUniversities,
  validateTurkishEduEmail,
} from './turkishUniversities';

describe('validateTurkishEduEmail (katı .edu.tr doğrulama)', () => {
  it('kök .edu.tr üniversite e-postalarını doğrular ve üniversiteyi bulur', () => {
    const res = validateTurkishEduEmail('ahmet.yilmaz@itu.edu.tr');
    expect(res.isValid).toBe(true);
    expect(res.university?.shortName).toBe('İTÜ');
    expect(res.university?.city).toBe('İstanbul');
  });

  it('öğrenci alt domainlerini (std., ogr., ug.) doğru üniversiteye çözer', () => {
    const ytu = validateTurkishEduEmail('zeynep@std.yildiz.edu.tr');
    expect(ytu.isValid).toBe(true);
    expect(ytu.university?.shortName).toBe('YTÜ');

    const bilkent = validateTurkishEduEmail('can@ug.bilkent.edu.tr');
    expect(bilkent.isValid).toBe(true);
    expect(bilkent.university?.shortName).toBe('Bilkent');

    const sabanci = validateTurkishEduEmail('elif@sabanciuniv.edu');
    expect(sabanci.isValid).toBe(true);
    expect(sabanci.university?.shortName).toBe('SÜ');
  });

  it('gmail, hotmail ve spoofed .edu.tr.com adreslerini reddeder', () => {
    expect(validateTurkishEduEmail('user@gmail.com').isValid).toBe(false);
    expect(validateTurkishEduEmail('user@itu.edu.tr.evil.com').isValid).toBe(false);
    expect(validateTurkishEduEmail('user@edu.tr').isValid).toBe(false);
    expect(validateTurkishEduEmail('user..name@itu.edu.tr').isValid).toBe(false);
    expect(validateTurkishEduEmail('').isValid).toBe(false);
  });

  it('Türkçe karakter normalize ederek üniversite arar', () => {
    const results = searchUniversities('bogazici');
    expect(results.some((u) => u.domain === 'boun.edu.tr')).toBe(true);
  });
});
