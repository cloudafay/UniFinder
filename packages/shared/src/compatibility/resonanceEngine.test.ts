import { describe, expect, it } from 'vitest';
import { calculateCampusResonance, type ResonanceProfileInput } from './resonanceEngine';

const baseUser: ResonanceProfileInput = {
  id: 'user-a',
  universityDomain: 'itu.edu.tr',
  universityShortName: 'İTÜ',
  faculty: 'Bilgisayar ve Bilişim Fakültesi',
  department: 'Bilgisayar Mühendisliği',
  lat: 41.1055,
  lng: 29.0252,
  interests: ['Yazılım', 'Nitelikli Kahve', 'Canlı Konser', 'Fotoğrafçılık'],
  vibeDna: {
    studyStyle: 'cafe_ambient',
    socialEnergy: 'small_crew',
    campusIntents: ['coffee_chat', 'study_buddy'],
    rhythmSchedule: 'evening_chiller',
  },
  musicProfile: {
    anthem: {
      trackId: '1',
      title: 'Senden Daha Güzel',
      artistName: 'Duman',
      source: 'itunes',
    },
    topArtists: [
      { id: 'a1', name: 'Duman', genres: ['Türkçe Rock'] },
      { id: 'a2', name: 'Arctic Monkeys', genres: ['Indie / Alternatif'] },
    ],
    favoriteGenres: ['Türkçe Rock', 'Indie / Alternatif'],
  },
  promptIds: ['campus_secret_spot', 'music_repeat_song'],
  joinedEventIds: ['evt-1'],
  joinedGroupIds: ['grp-1'],
};

describe('calculateCampusResonance', () => {
  it('aynı kampüs, ortak müzik, ortak etkinlik ve Vibe DNA ile yüksek rezonans üretir', () => {
    const strongMatch: ResonanceProfileInput = {
      ...baseUser,
      id: 'user-b',
      department: 'Yapay Zeka Mühendisliği',
      lat: 41.106,
      lng: 29.026,
    };

    const result = calculateCampusResonance(baseUser, strongMatch);
    expect(result.score).toBeGreaterThanOrEqual(82);
    expect(result.tier).toBe('Efsane Rezonans');
    expect(result.commonArtists).toContain('Duman');
    expect(result.highlights.length).toBeGreaterThan(0);
    expect(result.distanceKm).toBeLessThan(1);
  });

  it('farklı şehir, farklı zevk ve farklı ritimde daha düşük ama anlamlı skor döner', () => {
    const distantProfile: ResonanceProfileInput = {
      id: 'user-c',
      universityDomain: 'akdeniz.edu.tr',
      universityShortName: 'AÜ',
      faculty: 'Tıp Fakültesi',
      department: 'Tıp',
      lat: 36.8979,
      lng: 30.6481,
      interests: ['Yüzme', 'Tiyatro'],
      vibeDna: {
        studyStyle: 'library_silent',
        socialEnergy: 'concert_fest',
        campusIntents: ['event_partner'],
        rhythmSchedule: 'early_bird',
      },
      musicProfile: {
        anthem: null,
        topArtists: [{ id: 'a9', name: 'Mozart', genres: ['Klasik / Film Müzikleri'] }],
        favoriteGenres: ['Klasik / Film Müzikleri'],
      },
    };

    const result = calculateCampusResonance(baseUser, distantProfile);
    expect(result.score).toBeLessThan(45);
    expect(result.tier).toBe('Keşfetmeye Değer');
    expect(result.distanceKm).toBeGreaterThan(400);
  });
});
