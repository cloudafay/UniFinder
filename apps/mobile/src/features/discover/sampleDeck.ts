// Keşfet ve Eşleşme önizleme verisi (yalnızca API kapalı/demo modunda devreye girer)
import type { MusicProfile, VibeDna } from '@unifinder/shared';

export interface DiscoverCardCandidate {
  userId: string;
  fullName: string;
  age: number;
  classYear: string;
  universityDomain: string;
  universityName: string;
  universityShortName: string;
  city: string;
  faculty: string;
  department: string;
  bio: string;
  photos: string[];
  interests: string[];
  vibeDna: VibeDna;
  musicProfile: MusicProfile;
  lat: number;
  lng: number;
  isPhotoVerified: boolean;
  activeBoost: boolean;
  prompts: { promptId: string; answer: string }[];
  joinedEventIds: string[];
  joinedGroupIds: string[];
}

export const SAMPLE_DISCOVER_CANDIDATES: DiscoverCardCandidate[] = [
  {
    userId: '11111111-1111-4111-8111-111111111101',
    fullName: 'Selin Kaya',
    age: 21,
    classYear: '3. Sınıf',
    universityDomain: 'itu.edu.tr',
    universityName: 'İstanbul Teknik Üniversitesi',
    universityShortName: 'İTÜ',
    city: 'İstanbul',
    faculty: 'Mimarlık Fakültesi',
    department: 'Endüstriyel Tasarım',
    bio: 'Taşkışla’da maket, hafta sonu analog fotoğraf yürüyüşleri ve canlı indie konserleri.',
    photos: [
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&auto=format&fit=crop&q=80',
    ],
    interests: ['Tasarım', 'Nitelikli Kahve', 'Fotoğrafçılık', 'Canlı Konser', 'Sergi & Müze'],
    vibeDna: {
      studyStyle: 'cafe_ambient',
      socialEnergy: 'small_crew',
      campusIntents: ['coffee_chat', 'event_partner'],
      rhythmSchedule: 'evening_chiller',
    },
    musicProfile: {
      anthem: {
        trackId: 'madrigal-1',
        title: 'Seni Dert Etmeler',
        artistName: 'Madrigal',
        source: 'itunes',
      },
      topArtists: [
        { id: 'a1', name: 'Duman', genres: ['Türkçe Rock'] },
        { id: 'a3', name: 'Madrigal', genres: ['Indie / Alternatif'] },
        { id: 'a4', name: 'Mor ve Ötesi', genres: ['Türkçe Rock'] },
      ],
      favoriteGenres: ['Indie / Alternatif', 'Türkçe Rock'],
    },
    lat: 41.1062,
    lng: 29.0241,
    isPhotoVerified: true,
    activeBoost: true,
    prompts: [
      {
        promptId: 'campus_ideal_break',
        answer: 'Taşkışla bahçesinde filtre kahve + kulaklıkta Madrigal eşliğinde eskiz çizerken.',
      },
      {
        promptId: 'deep_first_meet',
        answer: 'Klasik AVM kafesi yerine Karaköy’de kısa bir sergi turu + sıcak çikolata.',
      },
    ],
    joinedEventIds: ['evt-coffee-1'],
    joinedGroupIds: ['grp-design'],
  },
  {
    userId: '11111111-1111-4111-8111-111111111102',
    fullName: 'Kaan Yılmaz',
    age: 22,
    classYear: '4. Sınıf',
    universityDomain: 'boun.edu.tr',
    universityName: 'Boğaziçi Üniversitesi',
    universityShortName: 'BOÜN',
    city: 'İstanbul',
    faculty: 'Mühendislik Fakültesi',
    department: 'Endüstri Mühendisliği',
    bio: 'Güney çimlerde gitar, hackathon ekipleri ve Boğaz’da sabah koşuları.',
    photos: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&auto=format&fit=crop&q=80',
    ],
    interests: ['Girişimcilik', 'Yazılım', 'Koşu', 'Gitar / Enstrüman', 'Nitelikli Kahve'],
    vibeDna: {
      studyStyle: 'group_sprint',
      socialEnergy: 'campus_butterfly',
      campusIntents: ['study_buddy', 'campus_circle'],
      rhythmSchedule: 'midday_flow',
    },
    musicProfile: {
      anthem: {
        trackId: 'am-1',
        title: 'Do I Wanna Know?',
        artistName: 'Arctic Monkeys',
        source: 'itunes',
      },
      topArtists: [
        { id: 'a2', name: 'Arctic Monkeys', genres: ['Indie / Alternatif'] },
        { id: 'a1', name: 'Duman', genres: ['Türkçe Rock'] },
      ],
      favoriteGenres: ['Indie / Alternatif', 'Türkçe Rock', 'Lo-Fi / Study Beats'],
    },
    lat: 41.0836,
    lng: 29.0506,
    isPhotoVerified: true,
    activeBoost: false,
    prompts: [
      {
        promptId: 'campus_club_dream',
        answer: 'Gece 01:00 Kahve & Yan Proje Bitirme Kulübü.',
      },
    ],
    joinedEventIds: ['evt-hack-1'],
    joinedGroupIds: ['grp-dev'],
  },
  {
    userId: '11111111-1111-4111-8111-111111111103',
    fullName: 'Zeynep Arıkan',
    age: 20,
    classYear: '2. Sınıf',
    universityDomain: 'yildiz.edu.tr',
    universityName: 'Yıldız Teknik Üniversitesi',
    universityShortName: 'YTÜ',
    city: 'İstanbul',
    faculty: 'Fen-Edebiyat Fakültesi',
    department: 'Psikoloji',
    bio: 'Davutpaşa orta bahçede kitap, sinema kulübü ve film müzikleri koleksiyoneri.',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80',
    ],
    interests: ['Sinema', 'Edebiyat', 'Podcast', 'Fotoğrafçılık', 'Masa Oyunları'],
    vibeDna: {
      studyStyle: 'library_silent',
      socialEnergy: 'deep_one_on_one',
      campusIntents: ['coffee_chat', 'dating'],
      rhythmSchedule: 'evening_chiller',
    },
    musicProfile: {
      anthem: {
        trackId: 'büyük-ev-1',
        title: 'Güneş Yerinde',
        artistName: 'Büyük Ev Ablukada',
        source: 'itunes',
      },
      topArtists: [
        { id: 'a5', name: 'Büyük Ev Ablukada', genres: ['Indie / Alternatif'] },
        { id: 'a3', name: 'Madrigal', genres: ['Indie / Alternatif'] },
      ],
      favoriteGenres: ['Indie / Alternatif', 'Klasik / Film Müzikleri'],
    },
    lat: 41.0256,
    lng: 28.8894,
    isPhotoVerified: false,
    activeBoost: false,
    prompts: [
      {
        promptId: 'deep_3am_topic',
        answer: 'A24 filmlerinin final sahneleri ve insanların neden aynı şarkıyı 40 kez üst üste dinlediği.',
      },
    ],
    joinedEventIds: [],
    joinedGroupIds: ['grp-cinema'],
  },
];
