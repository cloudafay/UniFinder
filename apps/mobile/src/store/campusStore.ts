// Kampüs Sosyal Merkezi Store (Etkinlikler, Gruplar & Grup Sohbeti, 24s Hikayeler, Gamification & Boost)
import { create } from 'zustand';
import type { EventCategoryId, GroupCategoryId } from '@unifinder/shared';

export interface CampusEventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategoryId;
  locationName: string;
  universityShortName: string;
  lat: number;
  lng: number;
  startsAt: string;
  maxParticipants: number;
  participantCount: number;
  isJoined: boolean;
  campusOnly: boolean;
  creatorName: string;
}

export interface GroupMsgItem {
  id: string;
  groupId: string;
  senderId: string | null;
  senderName: string;
  content: string;
  messageType: 'text' | 'image' | 'system';
  createdAt: string;
}

export interface CampusGroupItem {
  id: string;
  name: string;
  description: string;
  category: GroupCategoryId;
  universityShortName: string;
  isPublic: boolean;
  campusOnly: boolean;
  inviteCode: string;
  maxMembers: number;
  memberCount: number;
  isMember: boolean;
  myRole: 'admin' | 'moderator' | 'member' | null;
}

export interface CampusStorySlide {
  id: string;
  imageUrl: string;
  caption?: string;
  createdAt: string;
  viewed: boolean;
  viewCount: number;
  reactions: Record<string, number>;
}

export interface CampusStoryUserGroup {
  userId: string;
  userName: string;
  universityShortName: string;
  avatarUrl: string;
  slides: CampusStorySlide[];
}

export interface DailyTaskItem {
  taskType: string;
  title: string;
  target: number;
  current: number;
  xpReward: number;
  completed: boolean;
}

const INITIAL_EVENTS: CampusEventItem[] = [
  {
    id: 'evt-1',
    title: 'Ayazağa Filtre Kahve & Yan Proje Sprinti',
    description: 'Laptopunu al gel, 2 saat odaklanıp ardından yeni kampüs arkadaşlarıyla projeleri konuşuyoruz.',
    category: 'study',
    locationName: 'İTÜ MED Binası Teras',
    universityShortName: 'İTÜ',
    lat: 41.1055,
    lng: 29.0252,
    startsAt: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(),
    maxParticipants: 25,
    participantCount: 14,
    isJoined: true,
    campusOnly: false,
    creatorName: 'Deniz Aksoy',
  },
  {
    id: 'evt-2',
    title: 'Güney Çimlerde Akustik & Indie Akşamı',
    description: 'Gitarını ve termosunu getir. Madrigal, Duman ve Arctic Monkeys akustik seansı!',
    category: 'music',
    locationName: 'Boğaziçi Güney Kampüs Çimler',
    universityShortName: 'BOÜN',
    lat: 41.0836,
    lng: 29.0506,
    startsAt: new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString(),
    maxParticipants: 60,
    participantCount: 38,
    isJoined: false,
    campusOnly: false,
    creatorName: 'Kaan Yılmaz',
  },
  {
    id: 'evt-3',
    title: 'Karaköy Analog Fotoğraf Yürüyüşü',
    description: '35mm film veya telefonla gün batımı sokak fotoğrafçılığı + kahve molası.',
    category: 'art',
    locationName: 'Karaköy İskele Önü',
    universityShortName: 'İTÜ',
    lat: 41.0226,
    lng: 28.9759,
    startsAt: new Date(Date.now() + 74 * 60 * 60 * 1000).toISOString(),
    maxParticipants: 18,
    participantCount: 11,
    isJoined: false,
    campusOnly: false,
    creatorName: 'Selin Kaya',
  },
];

const INITIAL_GROUPS: CampusGroupItem[] = [
  {
    id: 'grp-1',
    name: 'İTÜ Yazılım & Hackathon Ekibi',
    description: 'Hafta sonu hackathonları, açık kaynak projeler ve staj ipuçları.',
    category: 'study',
    universityShortName: 'İTÜ',
    isPublic: true,
    campusOnly: true,
    inviteCode: 'ITU2026A',
    maxMembers: 50,
    memberCount: 24,
    isMember: true,
    myRole: 'admin',
  },
  {
    id: 'grp-2',
    name: 'İstanbul Konser & Festival Tayfası',
    description: 'Harbiye, Zorlu PSM ve KüçükÇiftlik konserlerine birlikte giden üniversiteliler.',
    category: 'music',
    universityShortName: 'Çoklu Kampüs',
    isPublic: true,
    campusOnly: false,
    inviteCode: 'FEST99TR',
    maxMembers: 80,
    memberCount: 51,
    isMember: true,
    myRole: 'member',
  },
  {
    id: 'grp-3',
    name: 'Vize Haftası Gece Kütüphanesi',
    description: 'Gece 02:00’ye kadar pomodoro çalışma arkadaşları.',
    category: 'department',
    universityShortName: 'İTÜ',
    isPublic: false,
    campusOnly: true,
    inviteCode: 'VIZE2026',
    maxMembers: 30,
    memberCount: 16,
    isMember: false,
    myRole: null,
  },
];

const INITIAL_GROUP_MESSAGES: Record<string, GroupMsgItem[]> = {
  'grp-1': [
    {
      id: 'gm-1',
      groupId: 'grp-1',
      senderId: null,
      senderName: 'Sistem',
      content: '"İTÜ Yazılım & Hackathon Ekibi" grubu oluşturuldu.',
      messageType: 'system',
      createdAt: new Date(Date.now() - 120 * 60_000).toISOString(),
    },
    {
      id: 'gm-2',
      groupId: 'grp-1',
      senderId: 'u-mert',
      senderName: 'Mert Arslan',
      content: 'Bu cumartesi düzenlenecek AI Hackathon için 1 tasarımcı arıyoruz!',
      messageType: 'text',
      createdAt: new Date(Date.now() - 25 * 60_000).toISOString(),
    },
  ],
  'grp-2': [
    {
      id: 'gm-3',
      groupId: 'grp-2',
      senderId: 'u-selin',
      senderName: 'Selin Kaya',
      content: 'Cuma akşamı Madrigal konserine gelenler el kaldırsın 🎸',
      messageType: 'text',
      createdAt: new Date(Date.now() - 45 * 60_000).toISOString(),
    },
  ],
};

const INITIAL_STORIES: CampusStoryUserGroup[] = [
  {
    userId: 'st-selin',
    userName: 'Selin Kaya',
    universityShortName: 'İTÜ',
    avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80',
    slides: [
      {
        id: 's1',
        imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900&auto=format&fit=crop&q=80',
        caption: 'Taşkışla’da sabah filtre kahvesi ☕✨',
        createdAt: new Date(Date.now() - 90 * 60_000).toISOString(),
        viewed: false,
        viewCount: 19,
        reactions: { '🔥': 4, '☕': 6 },
      },
    ],
  },
  {
    userId: 'st-kaan',
    userName: 'Kaan Yılmaz',
    universityShortName: 'BOÜN',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    slides: [
      {
        id: 's2',
        imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&auto=format&fit=crop&q=80',
        caption: 'Güney çimlerde final öncesi son nefes 🌿',
        createdAt: new Date(Date.now() - 210 * 60_000).toISOString(),
        viewed: false,
        viewCount: 31,
        reactions: { '❤️': 8, '✨': 3 },
      },
    ],
  },
];

const INITIAL_TASKS: DailyTaskItem[] = [
  { taskType: 'discover_review', title: '5 kampüs profilini incele', target: 5, current: 3, xpReward: 30, completed: false },
  { taskType: 'send_signal', title: '2 buz kırıcılı istek gönder', target: 2, current: 1, xpReward: 40, completed: false },
  { taskType: 'chat_message', title: '3 sohbet mesajı gönder', target: 3, current: 3, xpReward: 35, completed: true },
  { taskType: 'campus_story', title: '1 kampüs hikayesi paylaş', target: 1, current: 0, xpReward: 45, completed: false },
];

interface CampusStoreState {
  events: CampusEventItem[];
  groups: CampusGroupItem[];
  groupMessages: Record<string, GroupMsgItem[]>;
  storyGroups: CampusStoryUserGroup[];
  tasks: DailyTaskItem[];
  boostsRemaining: number;
  boostExpiresAt: string | null;
  verificationStatus: 'none' | 'pending' | 'approved';

  toggleEventRsvp: (eventId: string) => void;
  addEvent: (event: CampusEventItem) => void;
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  deleteGroup: (groupId: string) => void;
  addGroup: (group: CampusGroupItem) => void;
  appendGroupMessage: (groupId: string, msg: GroupMsgItem) => void;
  addMyStory: (userId: string, userName: string, uniShort: string, avatar: string, imageUrl: string, caption?: string) => void;
  markStoryViewed: (userId: string, slideId: string) => void;
  reactToStory: (userId: string, slideId: string, emoji: string) => void;
  progressTask: (taskType: string) => number;
  activateBoost: () => boolean;
  setVerificationPending: () => void;
}

export const useCampusStore = create<CampusStoreState>((set, get) => ({
  events: INITIAL_EVENTS,
  groups: INITIAL_GROUPS,
  groupMessages: INITIAL_GROUP_MESSAGES,
  storyGroups: INITIAL_STORIES,
  tasks: INITIAL_TASKS,
  boostsRemaining: 1,
  boostExpiresAt: null,
  verificationStatus: 'none',

  toggleEventRsvp: (eventId) =>
    set((s) => ({
      events: s.events.map((e) => {
        if (e.id !== eventId) return e;
        const nextJoined = !e.isJoined;
        return {
          ...e,
          isJoined: nextJoined,
          participantCount: Math.max(0, e.participantCount + (nextJoined ? 1 : -1)),
        };
      }),
    })),

  addEvent: (event) => set((s) => ({ events: [event, ...s.events] })),

  joinGroup: (groupId) =>
    set((s) => ({
      groups: s.groups.map((g) =>
        g.id === groupId && !g.isMember
          ? { ...g, isMember: true, myRole: 'member', memberCount: g.memberCount + 1 }
          : g,
      ),
    })),

  leaveGroup: (groupId) =>
    set((s) => ({
      groups: s.groups.map((g) =>
        g.id === groupId && g.isMember
          ? { ...g, isMember: false, myRole: null, memberCount: Math.max(0, g.memberCount - 1) }
          : g,
      ),
    })),

  deleteGroup: (groupId) =>
    set((s) => ({
      groups: s.groups.filter((g) => g.id !== groupId),
    })),

  addGroup: (group) =>
    set((s) => ({
      groups: [group, ...s.groups],
      groupMessages: {
        ...s.groupMessages,
        [group.id]: [
          {
            id: `sys-${Date.now()}`,
            groupId: group.id,
            senderId: null,
            senderName: 'Sistem',
            content: `"${group.name}" kampüs grubu oluşturuldu.`,
            messageType: 'system',
            createdAt: new Date().toISOString(),
          },
        ],
      },
    })),

  appendGroupMessage: (groupId, msg) =>
    set((s) => {
      const prev = s.groupMessages[groupId] ?? [];
      if (prev.some((m) => m.id === msg.id)) return s;
      return { groupMessages: { ...s.groupMessages, [groupId]: [...prev, msg] } };
    }),

  addMyStory: (userId, userName, uniShort, avatar, imageUrl, caption) =>
    set((s) => {
      const slide: CampusStorySlide = {
        id: `story-${Date.now()}`,
        imageUrl,
        caption,
        createdAt: new Date().toISOString(),
        viewed: true,
        viewCount: 1,
        reactions: {},
      };
      const existing = s.storyGroups.find((g) => g.userId === userId);
      if (existing) {
        return {
          storyGroups: s.storyGroups.map((g) =>
            g.userId === userId ? { ...g, slides: [slide, ...g.slides] } : g,
          ),
        };
      }
      return {
        storyGroups: [
          { userId, userName, universityShortName: uniShort, avatarUrl: avatar, slides: [slide] },
          ...s.storyGroups,
        ],
      };
    }),

  markStoryViewed: (userId, slideId) =>
    set((s) => {
      const targetGroup = s.storyGroups.find((g) => g.userId === userId);
      const targetSlide = targetGroup?.slides.find((sl) => sl.id === slideId);
      if (!targetSlide || targetSlide.viewed) return s;

      return {
        storyGroups: s.storyGroups.map((g) =>
          g.userId === userId
            ? {
                ...g,
                slides: g.slides.map((sl) =>
                  sl.id === slideId ? { ...sl, viewed: true, viewCount: sl.viewCount + 1 } : sl,
                ),
              }
            : g,
        ),
      };
    }),

  reactToStory: (userId, slideId, emoji) =>
    set((s) => ({
      storyGroups: s.storyGroups.map((g) =>
        g.userId === userId
          ? {
              ...g,
              slides: g.slides.map((sl) =>
                sl.id === slideId
                  ? { ...sl, reactions: { ...sl.reactions, [emoji]: (sl.reactions[emoji] ?? 0) + 1 } }
                  : sl,
              ),
            }
          : g,
      ),
    })),

  progressTask: (taskType) => {
    let gainedXp = 0;
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.taskType !== taskType || t.completed) return t;
        const next = Math.min(t.target, t.current + 1);
        const done = next >= t.target;
        if (done) gainedXp = t.xpReward;
        return { ...t, current: next, completed: done };
      }),
    }));
    return gainedXp;
  },

  activateBoost: () => {
    const state = get();
    if (state.boostsRemaining <= 0) return false;
    set({
      boostsRemaining: state.boostsRemaining - 1,
      boostExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
    return true;
  },

  setVerificationPending: () => set({ verificationStatus: 'pending' }),
}));
