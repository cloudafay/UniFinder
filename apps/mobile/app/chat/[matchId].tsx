// Gerçek Zamanlı 1-1 Sohbet Ekranı (Cloudflare Durable Objects WebSocket + Optimistic UI + Güvenlik)
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { pickAndCompressImage, uploadCampusImage } from '../../src/lib/mediaUpload';
import { RoomSocketClient } from '../../src/lib/wsClient';
import { useMatchStore, type ChatMessageItem } from '../../src/store/matchStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function ChatDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { colors } = useCampusTheme();

  const myUserId = useProfileStore((s) => s.profile.userId);
  const { matches, messagesByMatch, appendMessage, removeMatch } = useMatchStore();
  const match = matches.find((m) => m.id === matchId);
  const messages = messagesByMatch[matchId ?? ''] ?? [];

  const [text, setText] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [otherOnline, setOtherOnline] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const socketRef = useRef<RoomSocketClient | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<FlatList<ChatMessageItem>>(null);

  useEffect(() => {
    if (!matchId) return;

    // İlk açılışta okundu bildirimi
    apiClient.post(`/v1/matches/${matchId}/read`).catch(() => undefined);

    const client = new RoomSocketClient(
      `/v1/ws/match/${matchId}`,
      (evt) => {
        if (evt.type === 'message' && evt.id && evt.senderId && evt.content) {
          appendMessage(matchId, {
            id: evt.id,
            matchId,
            senderId: evt.senderId,
            content: evt.content,
            messageType: evt.messageType ?? 'text',
            mediaUrl: evt.mediaUrl,
            createdAt: evt.createdAt ?? new Date().toISOString(),
          });
        } else if (evt.type === 'typing' && evt.userId !== myUserId) {
          setOtherTyping(Boolean(evt.isTyping));
        } else if (evt.type === 'presence' && evt.userId !== myUserId) {
          setOtherOnline(evt.status === 'online');
        }
      },
      setWsConnected,
    );

    socketRef.current = client;
    client.connect().catch(() => undefined);

    return () => {
      client.disconnect();
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, [appendMessage, matchId, myUserId]);

  const handleTypingChange = (val: string) => {
    setText(val);
    socketRef.current?.sendTyping(val.length > 0);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socketRef.current?.sendTyping(false);
    }, 1500);
  };

  const sendMessage = async (content: string, messageType: 'text' | 'image' = 'text', mediaUrl?: string) => {
    if (!matchId || (!content.trim() && !mediaUrl)) return;
    const tempId = `local-${Date.now()}`;
    const optimistic: ChatMessageItem = {
      id: tempId,
      matchId,
      senderId: myUserId,
      content: content.trim() || '📷 Fotoğraf',
      messageType,
      mediaUrl,
      createdAt: new Date().toISOString(),
    };

    Haptics.selectionAsync().catch(() => undefined);
    appendMessage(matchId, optimistic);
    setText('');
    socketRef.current?.sendTyping(false);

    apiClient
      .post(`/v1/matches/${matchId}/messages`, {
        content: optimistic.content,
        messageType,
        mediaUrl,
        clientTempId: tempId,
      })
      .catch(() => undefined);
  };

  const handlePickPhoto = async () => {
    try {
      const localUri = await pickAndCompressImage(false);
      if (!localUri) return;
      const uploaded = await uploadCampusImage(localUri, 'chat');
      await sendMessage('📷 Fotoğraf', 'image', uploaded);
    } catch {
      // izin verilmedi
    }
  };

  const handleSafetyAction = async (kind: 'block' | 'report' | 'unmatch') => {
    setMenuOpen(false);
    if (!match) return;

    if (kind === 'block') {
      await apiClient.post(`/v1/safety/block/${match.otherUserId}`).catch(() => undefined);
      removeMatch(match.id);
      router.back();
    } else if (kind === 'unmatch') {
      await apiClient.delete(`/v1/matches/${match.id}`).catch(() => undefined);
      removeMatch(match.id);
      router.back();
    } else {
      await apiClient
        .post('/v1/safety/report', { reportedUserId: match.otherUserId, reason: 'inappropriate_content' })
        .catch(() => undefined);
      setStatusNotice('Şikayet güvenle iletildi. Moderasyon ekibi inceleyecek.');
      setTimeout(() => setStatusNotice(null), 3500);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 6 }]}
    >
      {/* Üst Bar */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        {match?.otherUserPhoto && (
          <Image source={{ uri: match.otherUserPhoto }} style={styles.avatar} contentFit="cover" />
        )}
        <View style={styles.headMeta}>
          <Text style={[styles.headName, { color: colors.textPrimary }]}>
            {match?.otherUserName ?? 'Kampüs Sohbeti'}
          </Text>
          <Text style={[styles.headSub, { color: otherTyping || otherOnline ? colors.resonance : colors.textMuted }]}>
            {otherTyping
              ? 'yazıyor...'
              : otherOnline
                ? '● Çevrimiçi'
                : `${match?.universityShortName ?? ''} • %${match?.resonanceScore ?? 0} Uyum${wsConnected ? ' • Canlı' : ''}`}
          </Text>
        </View>
        <Pressable onPress={() => setMenuOpen(true)} style={styles.iconBtn} accessibilityLabel="Güvenlik menüsü">
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.textPrimary} />
        </Pressable>
      </View>

      {statusNotice && (
        <View style={[styles.notice, { backgroundColor: colors.indigoSoft }]}>
          <Text style={[styles.noticeText, { color: colors.indigo }]}>{statusNotice}</Text>
        </View>
      )}

      {/* Mesaj Listesi */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const isMine = item.senderId === myUserId;
          const isIcebreaker = item.messageType === 'icebreaker';
          return (
            <View style={[styles.msgRow, isMine ? styles.msgRowMine : styles.msgRowOther]}>
              <View
                style={[
                  styles.bubble,
                  isIcebreaker
                    ? { backgroundColor: colors.coralSoft, borderColor: colors.coral, borderWidth: 1 }
                    : isMine
                      ? { backgroundColor: colors.coral }
                      : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                {isIcebreaker && (
                  <Text style={[styles.iceLabel, { color: colors.coral }]}>✨ BUZ KIRICI NOT</Text>
                )}
                {item.mediaUrl && (
                  <Image source={{ uri: item.mediaUrl }} style={styles.chatImage} contentFit="cover" />
                )}
                <Text
                  style={[
                    styles.msgText,
                    { color: isMine && !isIcebreaker ? colors.onAccent : colors.textPrimary },
                  ]}
                >
                  {item.content}
                </Text>
                <View style={styles.msgFoot}>
                  <Text
                    style={[
                      styles.msgTime,
                      { color: isMine && !isIcebreaker ? 'rgba(255,255,255,0.75)' : colors.textMuted },
                    ]}
                  >
                    {new Date(item.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  {isMine && (
                    <Ionicons
                      name={item.readAt ? 'checkmark-done' : 'checkmark'}
                      size={13}
                      color={item.readAt ? '#FFFFFF' : 'rgba(255,255,255,0.65)'}
                    />
                  )}
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Mesaj Yazma Çubuğu */}
      <View
        style={[
          styles.composer,
          { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <Pressable onPress={handlePickPhoto} style={styles.attachBtn} accessibilityLabel="Fotoğraf gönder">
          <Ionicons name="image-outline" size={22} color={colors.textSecondary} />
        </Pressable>
        <TextInput
          value={text}
          onChangeText={handleTypingChange}
          placeholder="Kampüsten mesaj yaz..."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={2000}
          style={[styles.input, { backgroundColor: colors.background, color: colors.textPrimary }]}
        />
        <Pressable
          onPress={() => sendMessage(text)}
          disabled={!text.trim()}
          style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.coral : colors.border }]}
          accessibilityLabel="Gönder"
        >
          <Ionicons name="arrow-up" size={20} color="#FFF" />
        </Pressable>
      </View>

      {/* Güvenlik & Moderasyon Menüsü */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menuSheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.menuTitle, { color: colors.textMuted }]}>GÜVENLİK SEÇENEKLERİ</Text>
            <Pressable onPress={() => handleSafetyAction('unmatch')} style={styles.menuItem}>
              <Ionicons name="heart-dislike-outline" size={20} color={colors.textPrimary} />
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Eşleşmeyi Kaldır</Text>
            </Pressable>
            <Pressable onPress={() => handleSafetyAction('report')} style={styles.menuItem}>
              <Ionicons name="flag-outline" size={20} color={colors.warning} />
              <Text style={[styles.menuText, { color: colors.warning }]}>Kullanıcıyı Şikayet Et</Text>
            </Pressable>
            <Pressable onPress={() => handleSafetyAction('block')} style={styles.menuItem}>
              <Ionicons name="ban-outline" size={20} color={colors.danger} />
              <Text style={[styles.menuText, { color: colors.danger }]}>Kullanıcıyı Engelle</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 15 },
  headMeta: { flex: 1 },
  headName: { fontFamily: FONTS.extrabold, fontSize: 16 },
  headSub: { fontFamily: FONTS.semibold, fontSize: 12 },
  notice: { paddingHorizontal: 16, paddingVertical: 10 },
  noticeText: { fontFamily: FONTS.bold, fontSize: 12.5, textAlign: 'center' },
  listContent: { padding: SPACING.md, gap: 10 },
  msgRow: { flexDirection: 'row' },
  msgRowMine: { justifyContent: 'flex-end' },
  msgRowOther: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, gap: 5 },
  iceLabel: { fontFamily: FONTS.extrabold, fontSize: 10, letterSpacing: 0.7 },
  chatImage: { width: 210, height: 210, borderRadius: 12 },
  msgText: { fontFamily: FONTS.medium, fontSize: 14.5, lineHeight: 20 },
  msgFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  msgTime: { fontFamily: FONTS.medium, fontSize: 10, fontVariant: ['tabular-nums'] },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  attachBtn: { width: 40, height: 42, alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderRadius: 21,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 14.5,
  },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(12,13,18,0.6)', justifyContent: 'flex-end', padding: 16 },
  menuSheet: { borderRadius: RADII.xl, borderWidth: 1, padding: 18, gap: 6 },
  menuTitle: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1, marginBottom: 6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  menuText: { fontFamily: FONTS.bold, fontSize: 15 },
});
