// Gerçek Zamanlı Kampüs Grup Sohbeti (Cloudflare Durable Objects WebSocket)
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { RoomSocketClient } from '../../src/lib/wsClient';
import { useCampusStore, type GroupMsgItem } from '../../src/store/campusStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function GroupChatScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useCampusTheme();

  const myProfile = useProfileStore((s) => s.profile);
  const { groups, groupMessages, appendGroupMessage, joinGroup } = useCampusStore();
  const group = groups.find((g) => g.id === id);
  const msgs = groupMessages[id ?? ''] ?? [];

  const [text, setText] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const listRef = useRef<FlatList<GroupMsgItem>>(null);

  useEffect(() => {
    if (!id || !group?.isMember) return;
    const client = new RoomSocketClient(
      `/v1/groups/${id}/ws`,
      (evt) => {
        if (evt.type === 'message' && evt.id && evt.content) {
          appendGroupMessage(id, {
            id: evt.id,
            groupId: id,
            senderId: evt.senderId ?? null,
            senderName: evt.senderName ?? 'Öğrenci',
            content: evt.content,
            messageType: evt.messageType === 'image' ? 'image' : 'text',
            createdAt: evt.createdAt ?? new Date().toISOString(),
          });
        }
      },
      setWsConnected,
    );
    client.connect().catch(() => undefined);
    return () => client.disconnect();
  }, [appendGroupMessage, group?.isMember, id]);

  const handleSend = () => {
    if (!id || !text.trim()) return;
    const content = text.trim();
    const tempId = `gmsg-${Date.now()}`;
    appendGroupMessage(id, {
      id: tempId,
      groupId: id,
      senderId: myProfile.userId,
      senderName: myProfile.fullName,
      content,
      messageType: 'text',
      createdAt: new Date().toISOString(),
    });
    setText('');
    apiClient.post(`/v1/groups/${id}/messages`, { content, clientTempId: tempId }).catch(() => undefined);
  };

  if (!group) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.textPrimary, fontFamily: FONTS.bold }}>Grup bulunamadı.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 6 }]}
    >
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={[styles.headName, { color: colors.textPrimary }]}>{group.name}</Text>
          <Text style={[styles.headSub, { color: wsConnected ? colors.resonance : colors.textMuted }]}>
            {group.memberCount} üye • {group.universityShortName}{wsConnected ? ' • Canlı' : ''}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push(`/groups/settings/${group.id}`)}
          style={styles.iconBtn}
          accessibilityLabel="Grup ayarları"
        >
          <Ionicons name="settings-outline" size={20} color={colors.textPrimary} />
        </Pressable>
      </View>

      {!group.isMember ? (
        <View style={styles.joinGate}>
          <Ionicons name="people-outline" size={38} color={colors.indigo} />
          <Text style={[styles.gateTitle, { color: colors.textPrimary }]}>{group.name}</Text>
          <Text style={[styles.gateSub, { color: colors.textSecondary }]}>{group.description}</Text>
          <Pressable
            onPress={() => {
              joinGroup(group.id);
              apiClient.post(`/v1/groups/${group.id}/join`, {}).catch(() => undefined);
            }}
            style={[styles.joinBtn, { backgroundColor: colors.coral }]}
          >
            <Text style={styles.joinBtnText}>Gruba Katıl</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            ref={listRef}
            data={msgs}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            renderItem={({ item }) => {
              if (item.messageType === 'system') {
                return (
                  <View style={styles.systemRow}>
                    <Text style={[styles.systemText, { color: colors.textMuted, backgroundColor: colors.surfaceElevated }]}>
                      {item.content}
                    </Text>
                  </View>
                );
              }
              const isMine = item.senderId === myProfile.userId;
              return (
                <View style={[styles.msgRow, isMine ? styles.mine : styles.other]}>
                  <View
                    style={[
                      styles.bubble,
                      isMine
                        ? { backgroundColor: colors.indigo }
                        : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                    ]}
                  >
                    {!isMine && (
                      <Text style={[styles.senderName, { color: colors.coral }]}>{item.senderName}</Text>
                    )}
                    <Text style={[styles.msgText, { color: isMine ? '#FFF' : colors.textPrimary }]}>
                      {item.content}
                    </Text>
                  </View>
                </View>
              );
            }}
          />

          <View
            style={[
              styles.composer,
              { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 10) },
            ]}
          >
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Gruba mesaj yaz..."
              placeholderTextColor={colors.textMuted}
              multiline
              style={[styles.input, { backgroundColor: colors.background, color: colors.textPrimary }]}
            />
            <Pressable
              onPress={handleSend}
              disabled={!text.trim()}
              style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.indigo : colors.border }]}
            >
              <Ionicons name="arrow-up" size={20} color="#FFF" />
            </Pressable>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: SPACING.md, paddingBottom: 10, borderBottomWidth: 1 },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headName: { fontFamily: FONTS.extrabold, fontSize: 16 },
  headSub: { fontFamily: FONTS.semibold, fontSize: 12 },
  joinGate: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  gateTitle: { fontFamily: FONTS.extrabold, fontSize: 20, textAlign: 'center' },
  gateSub: { fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  joinBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: RADII.pill, marginTop: 8 },
  joinBtnText: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 15 },
  list: { padding: SPACING.md, gap: 10 },
  systemRow: { alignItems: 'center', marginVertical: 4 },
  systemText: { fontFamily: FONTS.semibold, fontSize: 11.5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADII.pill },
  msgRow: { flexDirection: 'row' },
  mine: { justifyContent: 'flex-end' },
  other: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', borderRadius: 16, paddingHorizontal: 13, paddingVertical: 9, gap: 3 },
  senderName: { fontFamily: FONTS.bold, fontSize: 11.5 },
  msgText: { fontFamily: FONTS.medium, fontSize: 14.5, lineHeight: 20 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1 },
  input: { flex: 1, minHeight: 42, maxHeight: 100, borderRadius: 21, paddingHorizontal: 16, paddingVertical: 10, fontFamily: FONTS.medium, fontSize: 14.5 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
