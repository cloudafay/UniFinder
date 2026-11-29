// Günlük Kampüs Görevleri, XP/Seviye ve Rozet Koleksiyonu
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BADGE_CATALOG } from '@unifinder/shared';
import { FONTS, RADII, SPACING } from '../src/design-system';
import { useCampusStore } from '../src/store/campusStore';
import { computeCampusLevel, useProfileStore, XP_PER_LEVEL } from '../src/store/profileStore';
import { useCampusTheme } from '../src/store/themeStore';

export default function GamificationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { profile, setProfile } = useProfileStore();
  const { tasks, progressTask } = useCampusStore();

  const currentLevel = computeCampusLevel(profile.xpPoints);
  const xpInLevel = profile.xpPoints % XP_PER_LEVEL;
  const levelPct = Math.round((xpInLevel / XP_PER_LEVEL) * 100);

  const safeBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/profile');
  };

  const handleTestAdvance = (taskType: string) => {
    const gained = progressTask(taskType);
    if (gained > 0) {
      const nextXp = profile.xpPoints + gained;
      setProfile({ xpPoints: nextXp, level: computeCampusLevel(nextXp) });
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={safeBack} style={styles.backBtn} accessibilityLabel="Geri">
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Görevler & Rozetler</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Seviye Kartı */}
        <View style={[styles.levelCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.levelTop}>
            <View>
              <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS SEVİYEN</Text>
              <Text style={[styles.levelBig, { color: colors.textPrimary }]}>Seviye {currentLevel}</Text>
            </View>
            <View style={[styles.streakPill, { backgroundColor: colors.coralSoft }]}>
              <Text style={[styles.streakText, { color: colors.coral }]}>🔥 {profile.streakDays} gün seri</Text>
            </View>
          </View>
          <View style={[styles.barTrack, { backgroundColor: colors.surfaceElevated }]}>
            <View style={[styles.barFill, { backgroundColor: colors.resonance, width: `${levelPct}%` }]} />
          </View>
          <Text style={[styles.xpNote, { color: colors.textSecondary }]}>
            {profile.xpPoints} toplam XP • Sonraki seviyeye {XP_PER_LEVEL - xpInLevel} XP kaldı
          </Text>
        </View>

        {/* Günlük Görevler */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>GÜNLÜK GÖREVLER (00:00 TR SIFIRLANIR)</Text>
        {tasks.map((t) => {
          const pct = Math.min(100, Math.round((t.current / t.target) * 100));
          return (
            <Pressable
              key={t.taskType}
              onPress={() => handleTestAdvance(t.taskType)}
              style={[
                styles.taskCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: t.completed ? colors.resonance : colors.border,
                },
              ]}
            >
              <View style={styles.taskHead}>
                <Text style={[styles.taskTitle, { color: colors.textPrimary }]}>{t.title}</Text>
                <View style={[styles.xpPill, { backgroundColor: t.completed ? colors.resonanceSoft : colors.indigoSoft }]}>
                  <Text style={[styles.xpPillText, { color: t.completed ? colors.resonance : colors.indigo }]}>
                    {t.completed ? '✓ Tamamlandı' : `+${t.xpReward} XP`}
                  </Text>
                </View>
              </View>
              <View style={[styles.barTrack, { backgroundColor: colors.surfaceElevated }]}>
                <View
                  style={[
                    styles.barFill,
                    { backgroundColor: t.completed ? colors.resonance : colors.coral, width: `${pct}%` },
                  ]}
                />
              </View>
              <Text style={[styles.taskSub, { color: colors.textMuted }]}>
                {t.current} / {t.target}
              </Text>
            </Pressable>
          );
        })}

        {/* Rozet Koleksiyonu */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: 8 }]}>KAMPÜS ROZETLERİ</Text>
        <View style={styles.badgeGrid}>
          {BADGE_CATALOG.map((b) => {
            const earned = profile.badges.includes(b.key);
            return (
              <View
                key={b.key}
                style={[
                  styles.badgeCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: earned ? colors.resonance : colors.border,
                    opacity: earned ? 1 : 0.62,
                  },
                ]}
              >
                <Text style={styles.badgeEmoji}>{earned ? '🏅' : '🔒'}</Text>
                <Text style={[styles.badgeName, { color: colors.textPrimary }]}>{b.name}</Text>
                <Text style={[styles.badgeDesc, { color: colors.textSecondary }]}>{b.description}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 11, paddingBottom: 36 },
  levelCard: { padding: 18, borderRadius: RADII.xl, borderWidth: 1, gap: 10 },
  levelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  levelBig: { fontFamily: FONTS.extrabold, fontSize: 26 },
  streakPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  streakText: { fontFamily: FONTS.bold, fontSize: 12.5 },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  xpNote: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.8 },
  taskCard: { padding: 14, borderRadius: RADII.lg, borderWidth: 1, gap: 8 },
  taskHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  taskTitle: { flex: 1, fontFamily: FONTS.bold, fontSize: 14 },
  xpPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADII.pill },
  xpPillText: { fontFamily: FONTS.bold, fontSize: 11.5 },
  taskSub: { fontFamily: FONTS.semibold, fontSize: 11.5, fontVariant: ['tabular-nums'] },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: { width: '48.2%', padding: 14, borderRadius: RADII.lg, borderWidth: 1, gap: 5 },
  badgeEmoji: { fontSize: 24 },
  badgeName: { fontFamily: FONTS.bold, fontSize: 13.5 },
  badgeDesc: { fontFamily: FONTS.regular, fontSize: 11.5, lineHeight: 16 },
});
