// Kampüs Ritmi (Vibe DNA), Promptlar, İlgi Alanları, Etkinlik/Grup Kategorileri ve Rozetler

export const STUDY_STYLES = [
  { id: 'library_silent', label: 'Sessiz Kütüphane', emoji: '📚' },
  { id: 'cafe_ambient', label: 'Kafe & Kahve', emoji: '☕' },
  { id: 'night_owl', label: 'Gece Kuşu', emoji: '🌙' },
  { id: 'group_sprint', label: 'Grup Çalışması', emoji: '🤝' },
  { id: 'last_minute', label: 'Final Haftası Savaşçısı', emoji: '⚡' },
] as const;

export const SOCIAL_ENERGIES = [
  { id: 'deep_one_on_one', label: '1-1 Derin Sohbet', emoji: '🫖' },
  { id: 'small_crew', label: 'Küçük Ekip', emoji: '🌿' },
  { id: 'campus_butterfly', label: 'Kulüp & Etkinlik', emoji: '🎪' },
  { id: 'concert_fest', label: 'Konser & Festival', emoji: '🎸' },
] as const;

export const CAMPUS_INTENTS = [
  { id: 'study_buddy', label: 'Ders & Proje Arkadaşı', emoji: '💻' },
  { id: 'campus_circle', label: 'Kampüs Çevresi', emoji: '🎓' },
  { id: 'event_partner', label: 'Etkinlik & Konser Partneri', emoji: '🎟️' },
  { id: 'coffee_chat', label: 'Kahve & Sohbet', emoji: '☕' },
  { id: 'dating', label: 'Romantik Tanışma', emoji: '✨' },
] as const;

export const RHYTHM_SCHEDULES = [
  { id: 'early_bird', label: 'Sabah 08:30 Dersi', emoji: '🌅' },
  { id: 'midday_flow', label: 'Öğlen Kampüsü', emoji: '☀️' },
  { id: 'evening_chiller', label: 'Akşam Çimenlik', emoji: '🌇' },
  { id: 'midnight_coder', label: 'Gece 02:00 Kütüphane', emoji: '🌌' },
] as const;

export const MUSIC_GENRES = [
  'Türkçe Rock',
  'Indie / Alternatif',
  'Türkçe Rap / Hip-Hop',
  'Pop',
  'Elektronik / House',
  'R&B / Soul',
  'Jazz / Blues',
  'Metal',
  'Klasik / Film Müzikleri',
  'Lo-Fi / Study Beats',
  'Anadolu Rock',
  'Arabesk / Akustik',
] as const;

export const INTEREST_CATEGORIES = [
  {
    category: 'Akademi & Teknoloji',
    items: ['Yazılım', 'Yapay Zeka', 'Girişimcilik', 'Tasarım', 'Robotik', 'Finans', 'Münazara', 'Bilim'],
  },
  {
    category: 'Kültür & Sanat',
    items: ['Sinema', 'Fotoğrafçılık', 'Tiyatro', 'Edebiyat', 'Sergi & Müze', 'Çizim', 'Podcast', 'Felsefe'],
  },
  {
    category: 'Müzik & Sahne',
    items: ['Canlı Konser', 'Gitar / Enstrüman', 'Plak Koleksiyonu', 'Festival', 'DJ / Prodüksiyon', 'Şarkı Söyleme'],
  },
  {
    category: 'Spor & Doğa',
    items: ['Koşu', 'Fitness', 'Kamp & Doğa Yürüyüşü', 'Basketbol', 'Voleybol', 'Tenis', 'Bisiklet', 'Yoga & Pilates', 'Yüzme'],
  },
  {
    category: 'Kampüs & Yaşam',
    items: ['Nitelikli Kahve', 'Masa Oyunları', 'E-Spor', 'Gönüllülük', 'Seyahat', 'Yemek Yapma', 'Hayvan Dostu', 'Dil Öğrenme'],
  },
] as const;

export const ALL_INTERESTS: readonly string[] = INTEREST_CATEGORIES.flatMap((c) => [...c.items]);

export interface CampusPrompt {
  id: string;
  category: 'campus' | 'music' | 'deep' | 'fun';
  question: string;
}

export const CAMPUS_PROMPTS: readonly CampusPrompt[] = [
  { id: 'campus_secret_spot', category: 'campus', question: 'Kampüste kimsenin bilmediği favori köşem...' },
  { id: 'campus_coffee_order', category: 'campus', question: 'Vize haftası beni ayakta tutan içecek ve ritüel:' },
  { id: 'campus_club_dream', category: 'campus', question: 'Üniversitede yeni bir kulüp kursam adı şu olurdu:' },
  { id: 'campus_best_memory', category: 'campus', question: 'Kampüsteki en unutulmaz anım:' },
  { id: 'campus_ideal_break', category: 'campus', question: 'İki ders arası 90 dakikam varsa beni şurada bulursun:' },
  { id: 'campus_prof_quote', category: 'campus', question: 'Bölümümle ilgili herkesin yanlış bildiği şey:' },
  { id: 'music_repeat_song', category: 'music', question: 'Son 1 haftadır kulaklığımda dönen şarkı ve hissi:' },
  { id: 'music_concert_bucket', category: 'music', question: 'Ölmeden önce canlı izlemek istediğim konser:' },
  { id: 'music_study_playlist', category: 'music', question: 'Gece çalışırken açtığım gizli çalma listesi teması:' },
  { id: 'music_unpopular', category: 'music', question: 'Müzik zevkimle ilgili en tartışmalı fikrim:' },
  { id: 'deep_green_flag', category: 'deep', question: 'Bir insanda beni anında etkileyen yeşil bayrak:' },
  { id: 'deep_3am_topic', category: 'deep', question: 'Gece 03:00’te saatlerce konuşabileceğim konu:' },
  { id: 'deep_this_year_goal', category: 'deep', question: 'Bu dönem kendime koyduğum en heyecanlı hedef:' },
  { id: 'deep_first_meet', category: 'deep', question: 'İlk buluşmada sıradan bir kafe yerine şunu yapalım:' },
  { id: 'fun_hot_take', category: 'fun', question: 'Kampüs yemekhanesi veya şehir hakkında cesur yorumum:' },
  { id: 'fun_two_truths', category: 'fun', question: 'İki doğru bir yalan (tahminini istek notuna yaz!):' },
  { id: 'fun_superpower', category: 'fun', question: 'Üniversite hayatında tek bir süper gücüm olsaydı:' },
  { id: 'fun_weekend_plan', category: 'fun', question: 'İdeal Pazar günüm tek cümleyle:' },
];

export const EVENT_CATEGORIES = [
  { id: 'study', label: 'Çalışma & Hackathon', emoji: '💻' },
  { id: 'coffee', label: 'Kahve & Tanışma', emoji: '☕' },
  { id: 'music', label: 'Konser & Müzik', emoji: '🎵' },
  { id: 'sport', label: 'Spor & Outdoor', emoji: '🏃' },
  { id: 'art', label: 'Sanat & Sinema', emoji: '🎬' },
  { id: 'club', label: 'Kulüp & Seminer', emoji: '🎓' },
  { id: 'games', label: 'Masa Oyunu & E-Spor', emoji: '🎲' },
] as const;

export const GROUP_CATEGORIES = [
  { id: 'department', label: 'Bölüm & Fakülte', emoji: '🏛️' },
  { id: 'study', label: 'Ders & Sınav Grubu', emoji: '📖' },
  { id: 'club', label: 'Kampüs Kulübü', emoji: '🚀' },
  { id: 'music', label: 'Müzik & Konser', emoji: '🎧' },
  { id: 'sport', label: 'Spor Ekibi', emoji: '⚽' },
  { id: 'hobby', label: 'Hobi & Oyun', emoji: '🎨' },
] as const;

export const STORY_REACTION_EMOJIS = ['❤️', '🔥', '😂', '😮', '👏', '🎵', '☕', '✨'] as const;

export const BADGE_CATALOG = [
  { key: 'verified_edu', name: 'Doğrulanmış Öğrenci', description: '.edu.tr e-postasıyla kampüs kimliğini doğruladı', rarity: 'common', icon: 'school' },
  { key: 'photo_verified', name: 'Gerçek Profil', description: 'Canlı poz fotoğraf doğrulamasını tamamladı', rarity: 'rare', icon: 'verified' },
  { key: 'music_soul', name: 'Müzik Ruhu', description: 'Kampüs Marşını ve 5 favori sanatçısını ekledi', rarity: 'common', icon: 'music-note' },
  { key: 'first_resonance', name: 'İlk Rezonans', description: 'İlk onaylı kampüs eşleşmesini gerçekleştirdi', rarity: 'common', icon: 'sparkles' },
  { key: 'event_host', name: 'Kampüs Organizatörü', description: 'İlk kampüs etkinliğini düzenledi', rarity: 'rare', icon: 'calendar' },
  { key: 'community_builder', name: 'Topluluk Lideri', description: 'Aktif bir kampüs grubu kurdu', rarity: 'epic', icon: 'users' },
  { key: 'streak_7', name: '7 Günlük Kampüs Serisi', description: 'Üst üste 7 gün kampüste aktifti', rarity: 'epic', icon: 'flame' },
  { key: 'campus_legend', name: 'Kampüs Efsanesi', description: 'Seviye 10 ve 25+ anlamlı kampüs bağlantısı', rarity: 'legendary', icon: 'trophy' },
] as const;

export type StudyStyleId = (typeof STUDY_STYLES)[number]['id'];
export type SocialEnergyId = (typeof SOCIAL_ENERGIES)[number]['id'];
export type CampusIntentId = (typeof CAMPUS_INTENTS)[number]['id'];
export type RhythmScheduleId = (typeof RHYTHM_SCHEDULES)[number]['id'];
export type EventCategoryId = (typeof EVENT_CATEGORIES)[number]['id'];
export type GroupCategoryId = (typeof GROUP_CATEGORIES)[number]['id'];
