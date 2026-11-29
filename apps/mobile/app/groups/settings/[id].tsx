import React from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../../src/design-system';
import { apiClient } from '../../../src/lib/apiClient';
import { useCampusStore } from '../../../src/store/campusStore';
import { useCampusTheme } from '../../../src/store/themeStore';

export default function GroupSettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useCampusTheme();
  const { groups, leaveGroup, deleteGroup } = useCampusStore();

  const group = groups.find((g) => g.id === id);
  if (!group) return null;

  const isAdmin = group.myRole === 'admin';

  const handleShareInvite = () => {
    Share.share({
      message: `🎓 UniFinder "${group.name}" kampüs grubuna katıl! Davet kodu: ${group.inviteCode}`,
    }).catch(() => undefined);
  };

  const handleLeave = () => {
    leaveGroup(group.id);
    apiClient.post(`/v1/groups/${group.id}/leave`).catch(() => undefined);
    router.replace('/(tabs)/campus');
  };

  const handleDelete = () => {
    deleteGroup(group.id);
    apiClient.delete(`/v1/groups/${group.id}`).catch(() => undefined);
    router.replace('/(tabs)/campus');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>Grup Ayarları</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{group.name}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{group.description}</Text>
          <Text style={[styles.meta, { color: colors.indigo }]}>
            {group.universityShortName} • {group.memberCount}/{group.maxMembers} üye • Rolün: {isAdmin ? 'Yönetici' : 'Üye'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.kicker, { color: colors.textMuted }]}>DAVET KODU</Text>
          <View style={styles.inviteRow}>
            <Text style={[styles.code, { color: colors.coral }]}>{group.inviteCode}</Text>
            <Pressable onPress={handleShareInvite} style={[styles.shareBtn, { backgroundColor: colors.coralSoft }]}>
              <Ionicons name="share-outline" size={16} color={colors.coral} />
              <Text style={[styles.shareText, { color: colors.coral }]}>Paylaş</Text>
            </Pressable>
          </View>
        </View>

        <CampusButton title="Gruptan Ayrıl" variant="outline" onPress={handleLeave} />

        {isAdmin && (
          <CampusButton
            title="Grubu Kalıcı Olarak Sil (Yönetici)"
            variant="secondary"
            onPress={handleDelete}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  iconBtn: { width: 38, height: 38, justifyContent: 'center' },
  headTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 14 },
  card: { padding: 16, borderRadius: RADII.lg, borderWidth: 1, gap: 8 },
  name: { fontFamily: FONTS.extrabold, fontSize: 20 },
  desc: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  meta: { fontFamily: FONTS.bold, fontSize: 12.5 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.8 },
  inviteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontFamily: FONTS.extrabold, fontSize: 22, letterSpacing: 3 },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADII.pill },
  shareText: { fontFamily: FONTS.bold, fontSize: 13 },
});
