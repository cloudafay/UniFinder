// Eşleşme ve Gelen İstekler Yerel/API Paylaşımlı Store (Onaylanan istek anında Sohbet sekmesinde belirir)
import { create } from 'zustand';

export interface IncomingLikeItem {
  id: string;
  senderId: string;
  senderName: string;
  senderAge: number;
  senderPhoto: string;
  universityShortName: string;
  department: string;
  resonanceScore: number;
  targetLabel: string;
  icebreakerNote: string | null;
  action: 'like' | 'super_signal';
}

export interface ChatMessageItem {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'story_reply' | 'icebreaker';
  mediaUrl?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface ActiveMatchItem {
  id: string;
  otherUserId: string;
  otherUserName: string;
  otherUserPhoto: string;
  universityShortName: string;
  department: string;
  resonanceScore: number;
  lastMessagePreview?: string;
  lastMessageAt: string;
}

const INITIAL_REQUESTS: IncomingLikeItem[] = [
  {
    id: 'req-demo-1',
    senderId: '22222222-2222-4222-8222-222222222201',
    senderName: 'Mert Arslan',
    senderAge: 22,
    senderPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    universityShortName: 'İTÜ',
    department: 'Yazılım Mühendisliği',
    resonanceScore: 89,
    targetLabel: '🎵 Kampüs Marşına tepki verdi',
    icebreakerNote: 'Duman konserine geçen ay gittim, Taşkışla kahve molasına varım!',
    action: 'super_signal',
  },
  {
    id: 'req-demo-2',
    senderId: '22222222-2222-4222-8222-222222222202',
    senderName: 'Ece Demir',
    senderAge: 20,
    senderPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
    universityShortName: 'BOÜN',
    department: 'Psikoloji',
    resonanceScore: 78,
    targetLabel: '💬 Prompt cevabını beğendi',
    icebreakerNote: 'Vize haftası kütüphane ekibine beni de ekle :)',
    action: 'like',
  },
];

const INITIAL_MATCHES: ActiveMatchItem[] = [
  {
    id: 'match-demo-1',
    otherUserId: '33333333-3333-4333-8333-333333333301',
    otherUserName: 'Defne Karahan',
    otherUserPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80',
    universityShortName: 'İTÜ',
    department: 'Mimarlık',
    resonanceScore: 91,
    lastMessagePreview: 'Yarın 14:00’te MED önünde kahve içelim mi?',
    lastMessageAt: new Date(Date.now() - 18 * 60_000).toISOString(),
  },
];

const INITIAL_MESSAGES: Record<string, ChatMessageItem[]> = {
  'match-demo-1': [
    {
      id: 'm1',
      matchId: 'match-demo-1',
      senderId: '33333333-3333-4333-8333-333333333301',
      content: 'İTÜ + Madrigal + nitelikli kahve üçlüsü harika denk gelmiş!',
      messageType: 'icebreaker',
      createdAt: new Date(Date.now() - 60 * 60_000).toISOString(),
    },
    {
      id: 'm2',
      matchId: 'match-demo-1',
      senderId: 'preview-student',
      content: 'Kesinlikle! Senin Taşkışla kahve önerini merak ettim.',
      messageType: 'text',
      readAt: new Date(Date.now() - 30 * 60_000).toISOString(),
      createdAt: new Date(Date.now() - 40 * 60_000).toISOString(),
    },
    {
      id: 'm3',
      matchId: 'match-demo-1',
      senderId: '33333333-3333-4333-8333-333333333301',
      content: 'Yarın 14:00’te MED önünde kahve içelim mi?',
      messageType: 'text',
      createdAt: new Date(Date.now() - 18 * 60_000).toISOString(),
    },
  ],
};

interface MatchStoreState {
  incomingRequests: IncomingLikeItem[];
  matches: ActiveMatchItem[];
  messagesByMatch: Record<string, ChatMessageItem[]>;
  approveRequest: (reqId: string) => ActiveMatchItem | null;
  declineRequest: (reqId: string) => void;
  appendMessage: (matchId: string, msg: ChatMessageItem) => void;
  removeMatch: (matchId: string) => void;
}

export const useMatchStore = create<MatchStoreState>((set, get) => ({
  incomingRequests: INITIAL_REQUESTS,
  matches: INITIAL_MATCHES,
  messagesByMatch: INITIAL_MESSAGES,

  approveRequest: (reqId) => {
    const req = get().incomingRequests.find((r) => r.id === reqId);
    if (!req) return null;

    const newMatchId = `match-${Date.now()}`;
    const now = new Date().toISOString();
    const newMatch: ActiveMatchItem = {
      id: newMatchId,
      otherUserId: req.senderId,
      otherUserName: req.senderName,
      otherUserPhoto: req.senderPhoto,
      universityShortName: req.universityShortName,
      department: req.department,
      resonanceScore: req.resonanceScore,
      lastMessagePreview: req.icebreakerNote ?? 'Yeni kampüs eşleşmesi!',
      lastMessageAt: now,
    };

    const seedMessages: ChatMessageItem[] = req.icebreakerNote
      ? [
          {
            id: `ice-${Date.now()}`,
            matchId: newMatchId,
            senderId: req.senderId,
            content: req.icebreakerNote,
            messageType: 'icebreaker',
            createdAt: now,
          },
        ]
      : [];

    set((s) => ({
      incomingRequests: s.incomingRequests.filter((r) => r.id !== reqId),
      matches: [newMatch, ...s.matches],
      messagesByMatch: { ...s.messagesByMatch, [newMatchId]: seedMessages },
    }));

    return newMatch;
  },

  declineRequest: (reqId) =>
    set((s) => ({
      incomingRequests: s.incomingRequests.filter((r) => r.id !== reqId),
    })),

  appendMessage: (matchId, msg) =>
    set((s) => {
      const existing = s.messagesByMatch[matchId] ?? [];
      if (existing.some((m) => m.id === msg.id)) return s;
      return {
        messagesByMatch: { ...s.messagesByMatch, [matchId]: [...existing, msg] },
        matches: s.matches.map((m) =>
          m.id === matchId
            ? { ...m, lastMessagePreview: msg.content, lastMessageAt: msg.createdAt }
            : m,
        ),
      };
    }),

  removeMatch: (matchId) =>
    set((s) => ({
      matches: s.matches.filter((m) => m.id !== matchId),
    })),
}));
