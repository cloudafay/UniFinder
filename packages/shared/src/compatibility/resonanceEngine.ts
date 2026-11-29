// Kampüs Rezonansı — Çok Boyutlu Uyum Motoru (0-100)
// UniFinder'ı sıradan swipe uygulamalarından ayıran açıklanabilir uyum algoritması.
import type { MusicProfile, VibeDna } from '../schemas';
import { normalizeTurkish } from '../data/turkishUniversities';

export interface ResonanceProfileInput {
  id: string;
  universityDomain: string;
  universityShortName: string;
  faculty: string;
  department: string;
  lat?: number | null;
  lng?: number | null;
  interests: string[];
  vibeDna?: VibeDna | null;
  musicProfile?: MusicProfile | null;
  promptIds?: string[];
  joinedEventIds?: string[];
  joinedGroupIds?: string[];
}

export interface ResonanceBreakdown {
  music: number; // 0-100 (ağırlık %30)
  vibeDna: number; // 0-100 (ağırlık %25)
  campusAcademic: number; // 0-100 (ağırlık %20)
  community: number; // 0-100 (ağırlık %15)
  interestsPrompts: number; // 0-100 (ağırlık %10)
}

export type ResonanceTier =
  | 'Efsane Rezonans'
  | 'Yüksek Uyum'
  | 'Güçlü Sinyal'
  | 'Keşfetmeye Değer';

export interface ResonanceResult {
  score: number; // 0-100
  tier: ResonanceTier;
  breakdown: ResonanceBreakdown;
  highlights: string[]; // "Neden Uyumlusunuz?" tek satır özetler
  commonArtists: string[];
  commonGenres: string[];
  commonInterests: string[];
  distanceKm: number | null;
}

const WEIGHTS = {
  music: 0.3,
  vibeDna: 0.25,
  campusAcademic: 0.2,
  community: 0.15,
  interestsPrompts: 0.1,
} as const;

export function calculateDistanceKm(
  lat1?: number | null,
  lng1?: number | null,
  lat2?: number | null,
  lng2?: number | null,
): number | null {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function intersectNormalized(a: string[], b: string[]): string[] {
  const setB = new Set(b.map(normalizeTurkish));
  const seen = new Set<string>();
  const matches: string[] = [];
  for (const item of a) {
    const key = normalizeTurkish(item);
    if (key && setB.has(key) && !seen.has(key)) {
      seen.add(key);
      matches.push(item);
    }
  }
  return matches;
}

function computeMusicScore(
  a?: MusicProfile | null,
  b?: MusicProfile | null,
): { score: number; commonArtists: string[]; commonGenres: string[]; sameAnthemArtist: boolean } {
  if (!a || !b) {
    return { score: 35, commonArtists: [], commonGenres: [], sameAnthemArtist: false };
  }

  const artistsA = a.topArtists.map((x) => x.name);
  const artistsB = b.topArtists.map((x) => x.name);
  const commonArtists = intersectNormalized(artistsA, artistsB);

  const genresA = [...a.favoriteGenres, ...a.topArtists.flatMap((x) => x.genres)];
  const genresB = [...b.favoriteGenres, ...b.topArtists.flatMap((x) => x.genres)];
  const commonGenres = intersectNormalized(genresA, genresB);

  const sameAnthemArtist =
    Boolean(a.anthem?.artistName && b.anthem?.artistName) &&
    normalizeTurkish(a.anthem!.artistName) === normalizeTurkish(b.anthem!.artistName);

  const artistDenom = Math.max(1, Math.min(artistsA.length, artistsB.length));
  const genreDenom = Math.max(1, Math.min(new Set(genresA.map(normalizeTurkish)).size, new Set(genresB.map(normalizeTurkish)).size));

  const artistPoints = Math.min(1, commonArtists.length / artistDenom) * 55;
  const genrePoints = Math.min(1, commonGenres.length / genreDenom) * 35;
  const anthemBonus = sameAnthemArtist ? 15 : 0;

  // Her iki taraf müzik eklediyse taban 20 puan (aktif müzik paylaşımı)
  const hasAnyMusic = artistsA.length > 0 && artistsB.length > 0;
  const raw = (hasAnyMusic ? 15 : 30) + artistPoints + genrePoints + anthemBonus;

  return {
    score: Math.min(100, Math.round(raw)),
    commonArtists,
    commonGenres,
    sameAnthemArtist,
  };
}

function computeVibeScore(a?: VibeDna | null, b?: VibeDna | null): { score: number; sharedIntents: number; sameStudy: boolean } {
  if (!a || !b) return { score: 45, sharedIntents: 0, sameStudy: false };

  let pts = 0;
  const sameStudy = a.studyStyle === b.studyStyle;
  if (sameStudy) pts += 30;
  if (a.socialEnergy === b.socialEnergy) pts += 25;
  if (a.rhythmSchedule === b.rhythmSchedule) pts += 20;

  const sharedIntents = intersectNormalized(a.campusIntents, b.campusIntents).length;
  if (sharedIntents > 0) {
    pts += Math.min(25, sharedIntents * 15);
  }

  return { score: Math.min(100, Math.max(15, pts)), sharedIntents, sameStudy };
}

function computeCampusAcademicScore(
  a: ResonanceProfileInput,
  b: ResonanceProfileInput,
  distanceKm: number | null,
): number {
  let pts = 20;
  const sameUni = a.universityDomain.toLowerCase() === b.universityDomain.toLowerCase();
  const sameFaculty = normalizeTurkish(a.faculty) === normalizeTurkish(b.faculty);
  const sameDept = normalizeTurkish(a.department) === normalizeTurkish(b.department);

  if (sameUni) pts += 45;
  if (sameDept) pts += 20;
  else if (sameFaculty) pts += 12;

  if (distanceKm !== null) {
    if (distanceKm <= 3) pts += 20;
    else if (distanceKm <= 15) pts += 12;
    else if (distanceKm <= 40) pts += 6;
  }

  return Math.min(100, pts);
}

function computeCommunityScore(a: ResonanceProfileInput, b: ResonanceProfileInput): { score: number; commonEvents: number; commonGroups: number } {
  const eventsA = new Set(a.joinedEventIds ?? []);
  const groupsA = new Set(a.joinedGroupIds ?? []);
  const commonEvents = (b.joinedEventIds ?? []).filter((id) => eventsA.has(id)).length;
  const commonGroups = (b.joinedGroupIds ?? []).filter((id) => groupsA.has(id)).length;

  const pts = Math.min(100, 25 + commonEvents * 30 + commonGroups * 25);
  return { score: pts, commonEvents, commonGroups };
}

function computeInterestsPromptsScore(a: ResonanceProfileInput, b: ResonanceProfileInput): { score: number; commonInterests: string[] } {
  const commonInterests = intersectNormalized(a.interests, b.interests);
  const sharedPrompts = intersectNormalized(a.promptIds ?? [], b.promptIds ?? []).length;

  const interestPts = Math.min(80, commonInterests.length * 22);
  const promptPts = Math.min(20, sharedPrompts * 10);

  return {
    score: Math.min(100, Math.max(15, interestPts + promptPts)),
    commonInterests,
  };
}

function resolveTier(score: number): ResonanceTier {
  if (score >= 82) return 'Efsane Rezonans';
  if (score >= 68) return 'Yüksek Uyum';
  if (score >= 52) return 'Güçlü Sinyal';
  return 'Keşfetmeye Değer';
}

export function calculateCampusResonance(
  viewer: ResonanceProfileInput,
  candidate: ResonanceProfileInput,
): ResonanceResult {
  const distanceKm = calculateDistanceKm(viewer.lat, viewer.lng, candidate.lat, candidate.lng);
  const music = computeMusicScore(viewer.musicProfile, candidate.musicProfile);
  const vibe = computeVibeScore(viewer.vibeDna, candidate.vibeDna);
  const campusAcademic = computeCampusAcademicScore(viewer, candidate, distanceKm);
  const community = computeCommunityScore(viewer, candidate);
  const interestsPrompts = computeInterestsPromptsScore(viewer, candidate);

  const weighted =
    music.score * WEIGHTS.music +
    vibe.score * WEIGHTS.vibeDna +
    campusAcademic * WEIGHTS.campusAcademic +
    community.score * WEIGHTS.community +
    interestsPrompts.score * WEIGHTS.interestsPrompts;

  const score = Math.min(99, Math.max(18, Math.round(weighted)));
  const highlights: string[] = [];

  if (viewer.universityDomain.toLowerCase() === candidate.universityDomain.toLowerCase()) {
    highlights.push(`İkiniz de ${candidate.universityShortName} kampüsündesiniz`);
  }
  if (music.commonArtists.length > 0) {
    highlights.push(`Ortak müzik: ${music.commonArtists.slice(0, 2).join(' & ')}`);
  } else if (music.commonGenres.length > 0) {
    highlights.push(`Aynı müzik frekansı: ${music.commonGenres.slice(0, 2).join(', ')}`);
  }
  if (community.commonEvents > 0 || community.commonGroups > 0) {
    highlights.push(
      community.commonEvents > 0
        ? `${community.commonEvents} ortak kampüs etkinliği`
        : `${community.commonGroups} ortak kampüs grubu`,
    );
  }
  if (vibe.sameStudy) {
    highlights.push('Aynı kampüs çalışma ritmi');
  }
  if (interestsPrompts.commonInterests.length > 0 && highlights.length < 3) {
    highlights.push(`Ortak ilgi: ${interestsPrompts.commonInterests.slice(0, 2).join(' • ')}`);
  }

  return {
    score,
    tier: resolveTier(score),
    breakdown: {
      music: music.score,
      vibeDna: vibe.score,
      campusAcademic,
      community: community.score,
      interestsPrompts: interestsPrompts.score,
    },
    highlights: highlights.slice(0, 3),
    commonArtists: music.commonArtists,
    commonGenres: music.commonGenres,
    commonInterests: interestsPrompts.commonInterests,
    distanceKm,
  };
}
