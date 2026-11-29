// Paylaşılan Zod Şemaları ve Uçtan Uca Tip Güvenli API Kontratları
import { z } from 'zod';
import {
  CAMPUS_INTENTS,
  EVENT_CATEGORIES,
  GROUP_CATEGORIES,
  RHYTHM_SCHEDULES,
  SOCIAL_ENERGIES,
  STORY_REACTION_EMOJIS,
  STUDY_STYLES,
} from '../constants/campus';
import { CLASS_YEARS, validateTurkishEduEmail } from '../data/turkishUniversities';

const studyStyleIds = STUDY_STYLES.map((s) => s.id) as [string, ...string[]];
const socialEnergyIds = SOCIAL_ENERGIES.map((s) => s.id) as [string, ...string[]];
const campusIntentIds = CAMPUS_INTENTS.map((s) => s.id) as [string, ...string[]];
const rhythmScheduleIds = RHYTHM_SCHEDULES.map((s) => s.id) as [string, ...string[]];
const eventCategoryIds = EVENT_CATEGORIES.map((c) => c.id) as [string, ...string[]];
const groupCategoryIds = GROUP_CATEGORIES.map((c) => c.id) as [string, ...string[]];

// --- Auth Schemas (Katı .edu.tr) ---
export const EduEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .refine((val) => validateTurkishEduEmail(val).isValid, {
    message: 'Yalnızca geçerli bir .edu.tr üniversite e-posta adresi kabul edilir.',
  });

export const RequestOtpSchema = z.object({
  email: EduEmailSchema,
  purpose: z.enum(['register', 'login', 'reset_password']).default('register'),
});

export const VerifyOtpSchema = z.object({
  email: EduEmailSchema,
  code: z.string().regex(/^\d{6}$/, '6 haneli doğrulama kodunu girin.'),
  purpose: z.enum(['register', 'login', 'reset_password']).default('register'),
});

export const RegisterCompleteSchema = z.object({
  verificationToken: z.string().min(16),
  password: z
    .string()
    .min(8, 'Şifre en az 8 karakter olmalıdır.')
    .max(128),
  fullName: z.string().trim().min(2, 'Ad soyad en az 2 karakter olmalıdır.').max(60),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Doğum tarihi YYYY-AA-GG formatında olmalıdır.'),
  gender: z.enum(['female', 'male', 'non_binary', 'prefer_not_to_say']).default('prefer_not_to_say'),
  faculty: z.string().trim().min(2).max(100),
  department: z.string().trim().min(2).max(100),
  classYear: z.enum(CLASS_YEARS),
});

export const LoginSchema = z.object({
  email: EduEmailSchema,
  password: z.string().min(1, 'Şifre gerekli.'),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(20),
});

// --- Vibe DNA & Music Schemas ---
export const VibeDnaSchema = z.object({
  studyStyle: z.enum(studyStyleIds),
  socialEnergy: z.enum(socialEnergyIds),
  campusIntents: z.array(z.enum(campusIntentIds)).min(1).max(3),
  rhythmSchedule: z.enum(rhythmScheduleIds),
});

export const MusicArtistSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(100),
  imageUrl: z.string().url().optional(),
  genres: z.array(z.string().max(40)).max(5).default([]),
});

export const MusicAnthemSchema = z.object({
  trackId: z.string().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  artistName: z.string().trim().min(1).max(120),
  albumArtUrl: z.string().url().optional(),
  previewUrl: z.string().url().optional(),
  source: z.enum(['itunes', 'deezer']),
});

export const MusicProfileSchema = z.object({
  anthem: MusicAnthemSchema.nullable().optional(),
  topArtists: z.array(MusicArtistSchema).max(5).default([]),
  favoriteGenres: z.array(z.string().max(40)).max(6).default([]),
  spotifyPlaylistUrl: z
    .string()
    .url()
    .refine(
      (url) => /^https:\/\/open\.spotify\.com\/(playlist|track|album|user)\//.test(url),
      'Geçerli bir Spotify paylaşım linki girin (https://open.spotify.com/...)',
    )
    .nullable()
    .optional(),
});

export const PromptAnswerInputSchema = z.object({
  promptId: z.string().min(2).max(60),
  answer: z.string().trim().min(3, 'Cevap en az 3 karakter olmalı.').max(220),
});

export const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(60).optional(),
  bio: z.string().trim().max(320).optional(),
  faculty: z.string().trim().min(2).max(100).optional(),
  department: z.string().trim().min(2).max(100).optional(),
  classYear: z.enum(CLASS_YEARS).optional(),
  interests: z.array(z.string().max(40)).max(12).optional(),
  photos: z.array(z.string().url()).max(6).optional(),
  vibeDna: VibeDnaSchema.optional(),
  musicProfile: MusicProfileSchema.optional(),
  prompts: z.array(PromptAnswerInputSchema).max(3).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

// --- Discover & Approval-Based Matching ---
export const DiscoverFiltersSchema = z.object({
  sameUniversityOnly: z.boolean().default(false),
  universityDomain: z.string().max(100).optional(),
  department: z.string().max(100).optional(),
  intents: z.array(z.enum(campusIntentIds)).max(5).optional(),
  minAge: z.number().int().min(18).max(40).default(18),
  maxAge: z.number().int().min(18).max(45).default(30),
  maxDistanceKm: z.number().int().min(1).max(500).default(50),
  minResonanceScore: z.number().int().min(0).max(100).default(0),
  photoVerifiedOnly: z.boolean().default(false),
  hasMusicOnly: z.boolean().default(false),
  limit: z.number().int().min(1).max(30).default(15),
  cursor: z.string().optional(),
});

export const SendLikeRequestSchema = z.object({
  targetUserId: z.string().uuid(),
  action: z.enum(['like', 'super_signal', 'pass']),
  targetSection: z.enum(['profile', 'photo', 'prompt', 'anthem']).default('profile'),
  targetRefId: z.string().max(80).optional(),
  icebreakerNote: z.string().trim().max(180).optional(),
});

export const RespondLikeRequestSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(['approve', 'decline']),
});

// --- Chat & Realtime WebSocket Events ---
export const SendChatMessageSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  messageType: z.enum(['text', 'image', 'story_reply', 'icebreaker']).default('text'),
  mediaUrl: z.string().url().optional(),
  storyId: z.string().uuid().optional(),
  clientTempId: z.string().max(64).optional(),
});

export const WsClientEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('message'),
    content: z.string().trim().min(1).max(2000),
    messageType: z.enum(['text', 'image', 'story_reply']).default('text'),
    mediaUrl: z.string().url().optional(),
    clientTempId: z.string().max(64).optional(),
  }),
  z.object({ type: z.literal('typing'), isTyping: z.boolean() }),
  z.object({ type: z.literal('read'), upToMessageId: z.string().uuid() }),
  z.object({ type: z.literal('ping') }),
]);

// --- Events ---
export const CreateEventSchema = z.object({
  title: z.string().trim().min(3).max(90),
  description: z.string().trim().min(10).max(1000),
  category: z.enum(eventCategoryIds),
  locationName: z.string().trim().min(2).max(120),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  maxParticipants: z.number().int().min(2).max(500).default(30),
  campusOnly: z.boolean().default(true),
  coverImageUrl: z.string().url().optional(),
});

// --- Groups ---
export const CreateGroupSchema = z.object({
  name: z.string().trim().min(3).max(70),
  description: z.string().trim().max(300).optional(),
  category: z.enum(groupCategoryIds),
  isPublic: z.boolean().default(true),
  campusOnly: z.boolean().default(true),
  maxMembers: z.number().int().min(3).max(100).default(50),
  avatarUrl: z.string().url().optional(),
});

// --- Stories ---
export const CreateStorySchema = z.object({
  imageUrl: z.string().url(),
  caption: z.string().trim().max(160).optional(),
});

export const StoryReactionSchema = z.object({
  emoji: z.enum(STORY_REACTION_EMOJIS),
});

// --- Safety & Verification ---
export const ReportUserSchema = z.object({
  reportedUserId: z.string().uuid(),
  reason: z.enum(['fake_profile', 'harassment', 'inappropriate_content', 'spam', 'non_student', 'other']),
  details: z.string().trim().max(500).optional(),
});

export const SubmitVerificationSchema = z.object({
  poseType: z.enum(['peace_sign', 'thumbs_up', 'wave']),
  privateStorageKey: z.string().min(10).max(255),
});

// --- Inferred Types ---
export type VibeDna = z.infer<typeof VibeDnaSchema>;
export type MusicArtist = z.infer<typeof MusicArtistSchema>;
export type MusicAnthem = z.infer<typeof MusicAnthemSchema>;
export type MusicProfile = z.infer<typeof MusicProfileSchema>;
export type DiscoverFilters = z.infer<typeof DiscoverFiltersSchema>;
export type SendLikeRequestInput = z.infer<typeof SendLikeRequestSchema>;
export type RespondLikeRequestInput = z.infer<typeof RespondLikeRequestSchema>;
export type CreateEventInput = z.infer<typeof CreateEventSchema>;
export type CreateGroupInput = z.infer<typeof CreateGroupSchema>;
export type WsClientEvent = z.infer<typeof WsClientEventSchema>;
