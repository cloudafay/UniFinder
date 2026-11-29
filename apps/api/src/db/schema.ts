// UniFinder v2 — Merkezi PostgreSQL Şeması (Drizzle ORM)
// Tek doğruluk kaynağı (Single Source of Truth) — eski 15 dağınık SQL dosyasının yerini alır.
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type { MusicProfile, VibeDna } from '@unifinder/shared';

// 1. Kimlik ve Oturum Tabloları (.edu.tr zorunlu)
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    universityDomain: text('university_domain').notNull(),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }).notNull(),
    role: text('role', { enum: ['student', 'admin'] }).notNull().default('student'),
    status: text('status', { enum: ['active', 'suspended', 'deleted'] }).notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_users_university_domain').on(t.universityDomain),
    check('chk_users_edu_email', sql`${t.email} LIKE '%.edu.tr' OR ${t.email} LIKE '%@sabanciuniv.edu'`),
  ],
);

export const emailOtps = pgTable(
  'email_otps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    purpose: text('purpose', { enum: ['register', 'login', 'reset_password'] }).notNull(),
    codeHash: text('code_hash').notNull(),
    verificationTokenHash: text('verification_token_hash'),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_email_otps_email_purpose').on(t.email, t.purpose)],
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    deviceInfo: text('device_info'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_refresh_tokens_user_id').on(t.userId)],
);

// 2. Profil, Kampüs Ritmi, Müzik ve Promptlar
export const profiles = pgTable(
  'profiles',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    fullName: text('full_name').notNull(),
    birthDate: text('birth_date').notNull(),
    gender: text('gender', { enum: ['female', 'male', 'non_binary', 'prefer_not_to_say'] })
      .notNull()
      .default('prefer_not_to_say'),
    universityDomain: text('university_domain').notNull(),
    universityName: text('university_name').notNull(),
    universityShortName: text('university_short_name').notNull(),
    city: text('city').notNull(),
    faculty: text('faculty').notNull(),
    department: text('department').notNull(),
    classYear: text('class_year').notNull(),
    bio: text('bio').notNull().default(''),
    photos: jsonb('photos').$type<string[]>().notNull().default([]),
    interests: jsonb('interests').$type<string[]>().notNull().default([]),
    vibeDna: jsonb('vibe_dna').$type<VibeDna | null>(),
    musicProfile: jsonb('music_profile').$type<MusicProfile | null>(),
    lat: doublePrecision('lat'),
    lng: doublePrecision('lng'),
    isPhotoVerified: boolean('is_photo_verified').notNull().default(false),
    isBoosted: boolean('is_boosted').notNull().default(false),
    boostExpiresAt: timestamp('boost_expires_at', { withTimezone: true }),
    xpPoints: integer('xp_points').notNull().default(0),
    level: integer('level').notNull().default(1),
    streakDays: integer('streak_days').notNull().default(0),
    onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
    discoverVisible: boolean('discover_visible').notNull().default(true),
    lastActiveAt: timestamp('last_active_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_profiles_uni_discover').on(t.universityDomain, t.discoverVisible),
    index('idx_profiles_boost_active').on(t.isBoosted, t.boostExpiresAt),
  ],
);

export const profilePrompts = pgTable(
  'profile_prompts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    promptId: text('prompt_id').notNull(),
    answer: text('answer').notNull(),
    likesCount: integer('likes_count').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('uq_profile_prompts_user_prompt').on(t.userId, t.promptId)],
);

// 3. Onaylı Eşleşme Modeli (Beğeni İstekleri -> Onay -> Eşleşme)
export const likeRequests = pgTable(
  'like_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    receiverId: uuid('receiver_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    action: text('action', { enum: ['like', 'super_signal', 'pass'] }).notNull(),
    status: text('status', { enum: ['pending', 'approved', 'declined', 'undone'] })
      .notNull()
      .default('pending'),
    targetSection: text('target_section', { enum: ['profile', 'photo', 'prompt', 'anthem'] })
      .notNull()
      .default('profile'),
    targetRefId: text('target_ref_id'),
    icebreakerNote: text('icebreaker_note'),
    resonanceScore: integer('resonance_score').notNull().default(50),
    undoExpiresAt: timestamp('undo_expires_at', { withTimezone: true }),
    respondedAt: timestamp('responded_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_like_requests_pair').on(t.senderId, t.receiverId),
    index('idx_like_requests_incoming').on(t.receiverId, t.status, t.createdAt),
    check('chk_like_requests_no_self', sql`${t.senderId} <> ${t.receiverId}`),
  ],
);

export const matches = pgTable(
  'matches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    user1Id: uuid('user1_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    user2Id: uuid('user2_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sourceRequestId: uuid('source_request_id').references(() => likeRequests.id, { onDelete: 'set null' }),
    resonanceScore: integer('resonance_score').notNull().default(50),
    isActive: boolean('is_active').notNull().default(true),
    lastMessageAt: timestamp('last_message_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_matches_canonical_pair').on(t.user1Id, t.user2Id),
    index('idx_matches_user1').on(t.user1Id, t.isActive, t.lastMessageAt),
    index('idx_matches_user2').on(t.user2Id, t.isActive, t.lastMessageAt),
    check('chk_matches_canonical_order', sql`${t.user1Id} < ${t.user2Id}`),
  ],
);

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    matchId: uuid('match_id')
      .notNull()
      .references(() => matches.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    messageType: text('message_type', { enum: ['text', 'image', 'story_reply', 'icebreaker'] })
      .notNull()
      .default('text'),
    mediaUrl: text('media_url'),
    storyId: uuid('story_id'),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_messages_match_created').on(t.matchId, t.createdAt)],
);

// 4. Kampüs Etkinlikleri, Gruplar ve Hikayeler
export const campusEvents = pgTable(
  'campus_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    universityDomain: text('university_domain').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    category: text('category').notNull(),
    locationName: text('location_name').notNull(),
    lat: doublePrecision('lat').notNull(),
    lng: doublePrecision('lng').notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    maxParticipants: integer('max_participants').notNull().default(30),
    campusOnly: boolean('campus_only').notNull().default(true),
    coverImageUrl: text('cover_image_url'),
    reminder24hSent: boolean('reminder_24h_sent').notNull().default(false),
    reminder1hSent: boolean('reminder_1h_sent').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_events_uni_starts').on(t.universityDomain, t.startsAt)],
);

export const eventParticipants = pgTable(
  'event_participants',
  {
    eventId: uuid('event_id')
      .notNull()
      .references(() => campusEvents.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.eventId, t.userId] })],
);

export const campusGroups = pgTable(
  'campus_groups',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    universityDomain: text('university_domain').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    category: text('category').notNull(),
    isPublic: boolean('is_public').notNull().default(true),
    campusOnly: boolean('campus_only').notNull().default(true),
    inviteCode: text('invite_code').notNull().unique(),
    maxMembers: integer('max_members').notNull().default(50),
    avatarUrl: text('avatar_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_groups_uni_public').on(t.universityDomain, t.isPublic)],
);

export const groupMembers = pgTable(
  'group_members',
  {
    groupId: uuid('group_id')
      .notNull()
      .references(() => campusGroups.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role', { enum: ['admin', 'moderator', 'member'] }).notNull().default('member'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.userId] })],
);

export const groupMessages = pgTable(
  'group_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => campusGroups.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id').references(() => users.id, { onDelete: 'set null' }),
    content: text('content').notNull(),
    messageType: text('message_type', { enum: ['text', 'image', 'system'] }).notNull().default('text'),
    mediaUrl: text('media_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_group_messages_group_created').on(t.groupId, t.createdAt)],
);

export const stories = pgTable(
  'stories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    universityDomain: text('university_domain').notNull(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_stories_active_expires').on(t.isActive, t.expiresAt)],
);

export const storyViews = pgTable(
  'story_views',
  {
    storyId: uuid('story_id')
      .notNull()
      .references(() => stories.id, { onDelete: 'cascade' }),
    viewerId: uuid('viewer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    viewedAt: timestamp('viewed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.storyId, t.viewerId] })],
);

export const storyReactions = pgTable(
  'story_reactions',
  {
    storyId: uuid('story_id')
      .notNull()
      .references(() => stories.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    emoji: text('emoji').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.storyId, t.userId] })],
);

// 5. Sosyal Grafik, Bildirim, Gamification, Doğrulama, Güvenlik ve Sunucu Planları
export const follows = pgTable(
  'follows',
  {
    followerId: uuid('follower_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    followingId: uuid('following_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.followerId, t.followingId] })],
);

export const profileViews = pgTable(
  'profile_views',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    profileUserId: uuid('profile_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    viewerId: uuid('viewer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    viewedAt: timestamp('viewed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_profile_views_target').on(t.profileUserId, t.viewedAt)],
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    type: text('type', {
      enum: ['like_request', 'match', 'message', 'event_reminder', 'group_invite', 'story_reaction', 'badge_earned', 'verification'],
    }).notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_notifications_user_created').on(t.userId, t.createdAt)],
);

export const pushTokens = pgTable(
  'push_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expoPushToken: text('expo_push_token').notNull().unique(),
    platform: text('platform', { enum: ['ios', 'android'] }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_push_tokens_user').on(t.userId)],
);

export const dailyTasks = pgTable(
  'daily_tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    taskType: text('task_type').notNull(),
    target: integer('target').notNull(),
    current: integer('current').notNull().default(0),
    xpReward: integer('xp_reward').notNull(),
    taskDate: text('task_date').notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [uniqueIndex('uq_daily_tasks_user_date_type').on(t.userId, t.taskDate, t.taskType)],
);

export const userBadges = pgTable(
  'user_badges',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    badgeKey: text('badge_key').notNull(),
    earnedAt: timestamp('earned_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.badgeKey] })],
);

export const entitlements = pgTable('entitlements', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  plan: text('plan', { enum: ['free', 'campus_plus'] }).notNull().default('free'),
  monthlyBoostsRemaining: integer('monthly_boosts_remaining').notNull().default(1),
  dailyLikesUsed: integer('daily_likes_used').notNull().default(0),
  dailyLikesResetDate: text('daily_likes_reset_date').notNull(),
  providerCustomerId: text('provider_customer_id'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const verificationRequests = pgTable(
  'verification_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    poseType: text('pose_type', { enum: ['peace_sign', 'thumbs_up', 'wave'] }).notNull(),
    privateStorageKey: text('private_storage_key').notNull(),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] }).notNull().default('pending'),
    rejectionReason: text('rejection_reason'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_verification_user_status').on(t.userId, t.status)],
);

export const blockedUsers = pgTable(
  'blocked_users',
  {
    blockerId: uuid('blocker_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    blockedId: uuid('blocked_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.blockerId, t.blockedId] })],
);

export const mutedUsers = pgTable(
  'muted_users',
  {
    muterId: uuid('muter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mutedId: uuid('muted_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.muterId, t.mutedId] })],
);

export const reports = pgTable(
  'reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    reporterId: uuid('reporter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reportedUserId: uuid('reported_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reason: text('reason').notNull(),
    details: text('details'),
    status: text('status', { enum: ['open', 'reviewed', 'actioned', 'dismissed'] }).notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_reports_status').on(t.status, t.createdAt)],
);
