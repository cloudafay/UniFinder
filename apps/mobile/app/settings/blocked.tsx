import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useCampusTheme } from '../../src/store/themeStore';

interface BlockedRow {
  userId: string;
  blockedAt: string;
  profile: { fullName: string; universityShortName: string } | null;
}

export default function BlockedUsersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const [blocked, setBlocked] = useState<BlockedRow[]>([]);

  useEffect(() => {
    apiClient
      .get<{ blocked: BlockedRow[] }>('/v1/safety/blocked')
      .then((res) => setBlocked(res.blocked))
      .catch(() => setBlocked([]));
  }, []);

  const handleUnblock = async (userId: string) => {
    setBlocked((prev) => prev.filter((x) => x.userId !== userId));
    await apiClient.delete(`/v1/safety/block/${userId}`).catch(() => undefined);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Engellenen Kullanıcılar</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {blocked.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="shield-checkmark-outline" size={32} color={colors.resonance} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Engellenmiş kullanıcı yok</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              Engellediğin öğrenciler Keşfet, İstekler ve Sohbet ekranlarından tamamen kaldırılır.
            </Text>
          </View>
        ) : (
          blocked.map((b) => (
            <View key={b.userId} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.textPrimary }]}>
                  {b.profile?.fullName ?? 'Kullanıcı'}
                </Text>
                <Text style={[styles.uni, { color: colors.textMuted }]}>
                  {b.profile?.universityShortName ?? 'Kampüs'}
                </Text>
              </View>
              <Pressable onPress={() => handleUnblock(b.userId)} style={[styles.unblockBtn, { borderColor: colors.border }]}>
                <Text style={[styles.unblockText, { color: colors.textPrimary }]}>Kaldır</Text>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 17 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 10 },
  empty: { padding: 26, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 8 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: RADII.md, borderWidth: 1 },
  name: { fontFamily: FONTS.bold, fontSize: 15 },
  uni: { fontFamily: FONTS.medium, fontSize: 12 },
  unblockBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  unblockText: { fontFamily: FONTS.bold, fontSize: 12.5 },
});
