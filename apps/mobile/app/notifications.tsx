// Bildirim Merkezi (Beğeni İstekleri, Eşleşmeler, Mesajlar ve Rozetler)
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../src/design-system';
import { apiClient } from '../src/lib/apiClient';
import { useCampusTheme } from '../src/store/themeStore';

interface NotificationRow {
  id: string;
  type: 'like_request' | 'match' | 'message' | 'badge_earned';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetRoute: string;
}

const SAMPLE_NOTIFICATIONS: NotificationRow[] = [
  {
    id: 'n1',
    type: 'like_request',
    title: '⚡ Süper Kampüs Sinyali!',
    body: 'Mert Arslan (%89 uyum) Kampüs Marşına tepki vererek istek gönderdi.',
    createdAt: '5 dk önce',
    read: false,
    targetRoute: '/(tabs)/requests',
  },
  {
    id: 'n2',
    type: 'match',
    title: '🎉 Kampüs Eşleşmesi Onaylandı!',
    body: 'Defne Karahan (%91 uyum) ile eşleştin. Sohbete devam et!',
    createdAt: '18 dk önce',
    read: false,
    targetRoute: '/chat/match-demo-1',
  },
  {
    id: 'n3',
    type: 'badge_earned',
    title: '🏅 Müzik Ruhu Rozeti Kazanıldı',
    body: 'Kampüs Marşını ve favori sanatçılarını ekleyerek +50 XP kazandın.',
    createdAt: 'Bugün',
    read: true,
    targetRoute: '/(tabs)/profile',
  },
];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const [items, setItems] = useState(SAMPLE_NOTIFICATIONS);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    apiClient.post('/v1/notifications/read-all').catch(() => undefined);
  };

  const openNotification = (n: NotificationRow) => {
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    apiClient.post(`/v1/notifications/${n.id}/read`).catch(() => undefined);
    router.replace(n.targetRoute as '/(tabs)/requests');
  };

  const safeBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/discover');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={safeBack} style={styles.backBtn} accessibilityLabel="Geri">
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Bildirimler</Text>
        <Pressable onPress={markAllRead}>
          <Text style={[styles.markAll, { color: colors.coral }]}>Tümünü Oku</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {items.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => openNotification(n)}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: n.read ? colors.border : colors.coral,
              },
            ]}
          >
            <View style={styles.cardHead}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{n.title}</Text>
              {!n.read && <View style={[styles.dot, { backgroundColor: colors.coral }]} />}
            </View>
            <Text style={[styles.cardBody, { color: colors.textSecondary }]}>{n.body}</Text>
            <Text style={[styles.cardTime, { color: colors.textMuted }]}>{n.createdAt}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  markAll: { fontFamily: FONTS.bold, fontSize: 13 },
  list: { paddingHorizontal: SPACING.lg, gap: 10, paddingBottom: 32 },
  card: { padding: 15, borderRadius: RADII.lg, borderWidth: 1, gap: 5 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontFamily: FONTS.bold, fontSize: 14.5 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  cardBody: { fontFamily: FONTS.regular, fontSize: 13.5, lineHeight: 19 },
  cardTime: { fontFamily: FONTS.medium, fontSize: 11.5, marginTop: 2 },
});
