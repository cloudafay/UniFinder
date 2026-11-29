import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { useMatchStore } from '../../src/store/matchStore';
import { useCampusTheme } from '../../src/store/themeStore';

function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const matches = useMatchStore((s) => s.matches);

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.resonance }]}>GERÇEK ZAMANLI SOHBET</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Sohbet ({matches.length})</Text>
        </View>
        <Pressable
          onPress={() => router.push('/notifications')}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLabel="Bildirim Merkezi"
        >
          <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {matches.length > 0 && (
          <View style={styles.stripSection}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>EŞLEŞMELERİN</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
              {matches.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.push(`/chat/${m.id}`)}
                  style={styles.stripItem}
                >
                  <View style={[styles.ring, { borderColor: colors.resonance }]}>
                    <Image source={{ uri: m.otherUserPhoto }} style={styles.stripAvatar} contentFit="cover" />
                  </View>
                  <View style={[styles.scoreTag, { backgroundColor: colors.resonance }]}>
                    <Text style={styles.scoreTagText}>%{m.resonanceScore}</Text>
                  </View>
                  <Text numberOfLines={1} style={[styles.stripName, { color: colors.textPrimary }]}>
                    {m.otherUserName.split(' ')[0]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: 4 }]}>MESAJLAR</Text>

        {matches.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="chatbubbles-outline" size={34} color={colors.coral} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Henüz aktif sohbetin yok</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              Gelen İstekler sekmesinden bir isteği onayladığında sohbet burada anında açılır.
            </Text>
          </View>
        ) : (
          matches.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => router.push(`/chat/${m.id}`)}
              style={[styles.chatRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Image source={{ uri: m.otherUserPhoto }} style={styles.rowAvatar} contentFit="cover" />
              <View style={styles.rowBody}>
                <View style={styles.rowHead}>
                  <Text style={[styles.rowName, { color: colors.textPrimary }]}>{m.otherUserName}</Text>
                  <Text style={[styles.rowTime, { color: colors.textMuted }]}>{formatShortTime(m.lastMessageAt)}</Text>
                </View>
                <Text style={[styles.rowMeta, { color: colors.indigo }]}>
                  {m.universityShortName} • {m.department} • %{m.resonanceScore}
                </Text>
                <Text numberOfLines={1} style={[styles.rowPreview, { color: colors.textSecondary }]}>
                  {m.lastMessagePreview ?? 'Sohbete başla!'}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 12,
  },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 32 },
  stripSection: { gap: 10 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.8 },
  strip: { gap: 14, paddingVertical: 4 },
  stripItem: { alignItems: 'center', width: 70 },
  ring: { padding: 2.5, borderRadius: 34, borderWidth: 2 },
  stripAvatar: { width: 58, height: 58, borderRadius: 29 },
  scoreTag: { marginTop: -10, paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADII.pill },
  scoreTagText: { color: '#FFF', fontFamily: FONTS.extrabold, fontSize: 10 },
  stripName: { fontFamily: FONTS.semibold, fontSize: 12, marginTop: 4 },
  chatRow: { flexDirection: 'row', gap: 12, padding: 13, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center' },
  rowAvatar: { width: 56, height: 56, borderRadius: 20 },
  rowBody: { flex: 1, gap: 2 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowName: { fontFamily: FONTS.extrabold, fontSize: 15.5 },
  rowTime: { fontFamily: FONTS.medium, fontSize: 11.5, fontVariant: ['tabular-nums'] },
  rowMeta: { fontFamily: FONTS.bold, fontSize: 11.5 },
  rowPreview: { fontFamily: FONTS.regular, fontSize: 13.5, marginTop: 2 },
  emptyCard: { padding: 26, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 10 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
});
