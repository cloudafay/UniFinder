// Kullanıcı Profil Durumu (API ile senkronize + Önizleme modunda anında düzenlenebilir)
import { create } from 'zustand';
import type { ClassYear, MusicProfile, VibeDna } from '@unifinder/shared';

export interface PromptEntry {
  promptId: string;
  answer: string;
}

export interface MyCampusProfile {
  userId: string;
  email: string;
  fullName: string;
  age: number;
  universityDomain: string;
  universityName: string;
  universityShortName: string;
  city: string;
  faculty: string;
  department: string;
  classYear: ClassYear;
  bio: string;
  photos: string[];
  interests: string[];
  vibeDna: VibeDna;
  musicProfile: MusicProfile;
  prompts: PromptEntry[];
  badges: string[];
  xpPoints: number;
  level: number;
  streakDays: number;
  isPhotoVerified: boolean;
}

export const XP_PER_LEVEL = 150;

export function computeCampusLevel(xpPoints: number): number {
  return Math.floor(Math.max(0, xpPoints) / XP_PER_LEVEL) + 1;
}

const DEFAULT_PREVIEW_PROFILE: MyCampusProfile = {
  userId: 'preview-student',
  email: 'ogrenci@itu.edu.tr',
  fullName: 'Deniz Aksoy',
  age: 21,
  universityDomain: 'itu.edu.tr',
  universityName: 'İstanbul Teknik Üniversitesi',
  universityShortName: 'İTÜ',
  city: 'İstanbul',
  faculty: 'Bilgisayar ve Bilişim Fakültesi',
  department: 'Bilgisayar Mühendisliği',
  classYear: '3. Sınıf',
  bio: 'Ayazağa’da kahve + açık kaynak projeler + hafta sonu konser ekipleri.',
  photos: [
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80',
  ],
  interests: ['Yazılım', 'Nitelikli Kahve', 'Canlı Konser', 'Fotoğrafçılık'],
  vibeDna: {
    studyStyle: 'cafe_ambient',
    socialEnergy: 'small_crew',
    campusIntents: ['coffee_chat', 'study_buddy', 'event_partner'],
    rhythmSchedule: 'evening_chiller',
  },
  musicProfile: {
    anthem: {
      trackId: '1440857781',
      title: 'Senden Daha Güzel',
      artistName: 'Duman',
      source: 'itunes',
    },
    topArtists: [
      { id: 'a1', name: 'Duman', genres: ['Türkçe Rock'] },
      { id: 'a2', name: 'Arctic Monkeys', genres: ['Indie / Alternatif'] },
      { id: 'a3', name: 'Madrigal', genres: ['Indie / Alternatif'] },
    ],
    favoriteGenres: ['Türkçe Rock', 'Indie / Alternatif', 'Lo-Fi / Study Beats'],
    spotifyPlaylistUrl: null,
  },
  prompts: [
    {
      promptId: 'campus_secret_spot',
      answer: 'MED binasının arka terası; gün batımında filtre kahve ve kulaklık eşliğinde harika.',
    },
    {
      promptId: 'music_concert_bucket',
      answer: 'Harbiye Açıkhava’da ön sıradan Mor ve Ötesi senfonik konseri.',
    },
  ],
  badges: ['verified_edu', 'music_soul'],
  xpPoints: 340,
  level: computeCampusLevel(340),
  streakDays: 4,
  isPhotoVerified: false,
};

interface ProfileStoreState {
  profile: MyCampusProfile;
  setProfile: (next: Partial<MyCampusProfile>) => void;
  setMusicProfile: (music: MusicProfile) => void;
  setPrompts: (prompts: PromptEntry[]) => void;
  reset: () => void;
}

export const useProfileStore = create<ProfileStoreState>((set) => ({
  profile: DEFAULT_PREVIEW_PROFILE,
  setProfile: (next) => set((s) => ({ profile: { ...s.profile, ...next } })),
  setMusicProfile: (musicProfile) =>
    set((s) => ({ profile: { ...s.profile, musicProfile } })),
  setPrompts: (prompts) => set((s) => ({ profile: { ...s.profile, prompts } })),
  reset: () => set({ profile: DEFAULT_PREVIEW_PROFILE }),
}));
