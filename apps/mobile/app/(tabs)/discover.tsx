import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { calculateCampusResonance } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, ResonanceBadge, SPACING } from '../../src/design-system';
import { IcebreakerModal, type IcebreakerContext } from '../../src/features/discover/IcebreakerModal';
import { ResonanceCard } from '../../src/features/discover/ResonanceCard';
import { SAMPLE_DISCOVER_CANDIDATES, type DiscoverCardCandidate } from '../../src/features/discover/sampleDeck';
import { apiClient } from '../../src/lib/apiClient';
import { useAudioPreview } from '../../src/lib/useAudioPreview';
import { useFilterStore } from '../../src/store/filterStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function DiscoverTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const myProfile = useProfileStore((s) => s.profile);
  const { filters, activeCount } = useFilterStore();
  const audio = useAudioPreview();
  const dragProgress = useSharedValue(0);

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [lastPassed, setLastPassed] = useState<{ userId: string; name: string; expiresAt: number } | null>(null);
  const [undoSeconds, setUndoSeconds] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [icebreaker, setIcebreaker] = useState<IcebreakerContext | null>(null);
  const [sendingLike, setSendingLike] = useState(false);

  // 5 saniyelik Geri Al geri sayımı
  useEffect(() => {
    if (!lastPassed) {
      setUndoSeconds(0);
      return;
    }
    const tick = () => {
      const rem = Math.ceil((lastPassed.expiresAt - Date.now()) / 1000);
      if (rem <= 0) {
        setLastPassed(null);
        setUndoSeconds(0);
      } else {
        setUndoSeconds(rem);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [lastPassed]);

  const deck = useMemo(() => {
    const viewerInput = {
      id: myProfile.userId,
      universityDomain: myProfile.universityDomain,
      universityShortName: myProfile.universityShortName,
      faculty: myProfile.faculty,
      department: myProfile.department,
      lat: 41.1055,
      lng: 29.0252,
      interests: myProfile.interests,
      vibeDna: myProfile.vibeDna,
      musicProfile: myProfile.musicProfile,
      promptIds: myProfile.prompts.map((p) => p.promptId),
      joinedEventIds: ['evt-coffee-1'],
    };

    return SAMPLE_DISCOVER_CANDIDATES.filter((c) => !dismissedIds.includes(c.userId))
      .map((candidate) => ({
        candidate,
        resonance: calculateCampusResonance(viewerInput, {
          id: candidate.userId,
          universityDomain: candidate.universityDomain,
          universityShortName: candidate.universityShortName,
          faculty: candidate.faculty,
          department: candidate.department,
          lat: candidate.lat,
          lng: candidate.lng,
          interests: candidate.interests,
          vibeDna: candidate.vibeDna,
          musicProfile: candidate.musicProfile,
          promptIds: candidate.prompts.map((p) => p.promptId),
          joinedEventIds: candidate.joinedEventIds,
          joinedGroupIds: candidate.joinedGroupIds,
        }),
      }))
      .filter(({ candidate, resonance }) => {
        if (filters.sameUniversityOnly && candidate.universityDomain !== myProfile.universityDomain) return false;
        if (filters.photoVerifiedOnly && !candidate.isPhotoVerified) return false;
        if (filters.hasMusicOnly && !candidate.musicProfile.anthem) return false;
        if (resonance.score < filters.minResonanceScore) return false;
        if (candidate.age < filters.minAge || candidate.age > filters.maxAge) return false;
        if (filters.department && !candidate.department.toLowerCase().includes(filters.department.toLowerCase())) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.candidate.activeBoost !== b.candidate.activeBoost) return a.candidate.activeBoost ? -1 : 1;
        return b.resonance.score - a.resonance.score;
      });
  }, [dismissedIds, filters, myProfile]);

  const current = deck[0];
  const nextCard = deck[1];

  const nextCardAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(dragProgress.value, [0, 1], [0.95, 1], Extrapolation.CLAMP);
    const translateY = interpolate(dragProgress.value, [0, 1], [10, 0], Extrapolation.CLAMP);
    const opacity = interpolate(dragProgress.value, [0, 1], [0.65, 1], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ scale }, { translateY }],
    };
  });

  const handlePass = (cand: DiscoverCardCandidate) => {
    audio.stop();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    setDismissedIds((prev) => [...prev, cand.userId]);
    setLastPassed({ userId: cand.userId, name: cand.fullName, expiresAt: Date.now() + 5_000 });
    apiClient.post('/v1/likes', { targetUserId: cand.userId, action: 'pass' }).catch(() => undefined);
  };

  const handleUndo = () => {
    if (!lastPassed) return;
    Haptics.selectionAsync().catch(() => undefined);
    setDismissedIds((prev) => prev.filter((id) => id !== lastPassed.userId));
    setLastPassed(null);
    apiClient.post('/v1/likes/undo').catch(() => undefined);
  };

  const handleSendLike = async (note?: string) => {
    if (!icebreaker) return;
    setSendingLike(true);
    try {
      audio.stop();
      await apiClient
        .post('/v1/likes', {
          targetUserId: icebreaker.targetUserId,
          action: icebreaker.action,
          targetSection: icebreaker.targetSection,
          targetRefId: icebreaker.targetRefId,
          icebreakerNote: note,
        })
        .catch(() => undefined);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setDismissedIds((prev) => [...prev, icebreaker.targetUserId]);
      setToast(
        `${icebreaker.targetName} kullanıcısına ${
          icebreaker.action === 'super_signal' ? 'Süper Sinyal' : 'Eşleşme İsteği'
        } gönderildi! Onayladığında sohbet açılacak.`,
      );
      setIcebreaker(null);
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSendingLike(false);
    }
  };

  const filterBadge = activeCount();

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS REZONANSI</Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Keşfet</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => router.push('/notifications')}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Bildirimler"
          >
            <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/filters')}
            style={[styles.filterBtn, { backgroundColor: colors.surface, borderColor: filterBadge > 0 ? colors.coral : colors.border }]}
            accessibilityLabel="Filtreler"
          >
            <Ionicons name="options-outline" size={18} color={filterBadge > 0 ? colors.coral : colors.textPrimary} />
            <Text style={[styles.filterText, { color: filterBadge > 0 ? colors.coral : colors.textPrimary }]}>
              Filtre{filterBadge > 0 ? ` (${filterBadge})` : ''}
            </Text>
          </Pressable>
        </View>
      </View>

      {toast && (
        <View style={[styles.toast, { backgroundColor: colors.resonanceSoft, borderColor: colors.resonance }]}>
          <Text style={[styles.toastText, { color: colors.resonance }]}>{toast}</Text>
        </View>
      )}

      {lastPassed && undoSeconds > 0 && (
        <View style={[styles.undoBar, { backgroundColor: colors.textPrimary }]}>
          <Text style={[styles.undoText, { color: colors.background }]}>
            {lastPassed.name} geçildi ({undoSeconds}s)
          </Text>
          <Pressable onPress={handleUndo} style={[styles.undoBtn, { backgroundColor: colors.coral }]}>
            <Ionicons name="arrow-undo" size={14} color="#FFF" />
            <Text style={styles.undoBtnText}>Geri Al</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.deckWrap}>
        {current ? (
          <View style={styles.stackStage}>
            {/* Arkadaki Sıradaki Kart (Kaydırma sırasında yumuşakça büyür) */}
            {nextCard && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.peekCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  nextCardAnimatedStyle,
                ]}
              >
                {nextCard.candidate.photos[0] && (
                  <Image
                    source={{ uri: nextCard.candidate.photos[0] }}
                    style={styles.peekPhoto}
                    contentFit="cover"
                    contentPosition="top"
                  />
                )}
                <View style={styles.peekMeta}>
                  <ResonanceBadge score={nextCard.resonance.score} tier={nextCard.resonance.tier} />
                  <Text style={[styles.peekName, { color: colors.textPrimary }]}>
                    {nextCard.candidate.fullName}, {nextCard.candidate.age}
                  </Text>
                  <Text style={[styles.peekSub, { color: colors.textSecondary }]}>
                    {nextCard.candidate.department} • {nextCard.candidate.universityShortName}
                  </Text>
                </View>
              </Animated.View>
            )}

            <ResonanceCard
              key={current.candidate.userId}
              candidate={current.candidate}
              resonance={current.resonance}
              dragProgress={dragProgress}
              isTrackPlaying={
                Boolean(current.candidate.musicProfile.anthem) &&
                audio.activeTrackId === current.candidate.musicProfile.anthem?.trackId &&
                audio.isPlaying
              }
              isTrackLoading={
                Boolean(current.candidate.musicProfile.anthem) &&
                audio.loadingTrackId === current.candidate.musicProfile.anthem?.trackId
              }
              onToggleTrack={() => {
                const anthem = current.candidate.musicProfile.anthem;
                if (anthem) {
                  audio.toggleTrack(
                    anthem.trackId,
                    anthem.previewUrl,
                    `${anthem.title} ${anthem.artistName}`,
                  );
                }
              }}
              onSwipePass={() => handlePass(current.candidate)}
              onSuperSignal={() =>
                setIcebreaker({
                  targetUserId: current.candidate.userId,
                  targetName: current.candidate.fullName,
                  resonanceScore: current.resonance.score,
                  action: 'super_signal',
                  targetSection: 'profile',
                  contextLabel: `⚡ ${current.candidate.fullName} kullanıcısına öncelikli Süper Sinyal gönder`,
                })
              }
              onOpenLikeModal={(section, label, refId) =>
                setIcebreaker({
                  targetUserId: current.candidate.userId,
                  targetName: current.candidate.fullName,
                  resonanceScore: current.resonance.score,
                  action: 'like',
                  targetSection: section,
                  targetRefId: refId,
                  contextLabel: label,
                })
              }
            />
          </View>
        ) : (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="compass-outline" size={38} color={colors.coral} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Şimdilik tüm kampüs profillerini gördün</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              Filtrelerini genişletebilir veya önizleme destesini yeniden yükleyebilirsin.
            </Text>
            <CampusButton title="Desteyi Yenile" onPress={() => setDismissedIds([])} />
          </View>
        )}
      </View>

      <IcebreakerModal
        visible={Boolean(icebreaker)}
        context={icebreaker}
        sending={sendingLike}
        onClose={() => setIcebreaker(null)}
        onSend={handleSendLike}
      />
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
    zIndex: 2,
  },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 13, borderRadius: RADII.pill, borderWidth: 1 },
  filterText: { fontFamily: FONTS.bold, fontSize: 12.5 },
  toast: { marginHorizontal: SPACING.lg, marginBottom: 8, padding: 11, borderRadius: RADII.md, borderWidth: 1 },
  toastText: { fontFamily: FONTS.bold, fontSize: 12.5 },
  undoBar: {
    marginHorizontal: SPACING.lg,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  undoText: { fontFamily: FONTS.semibold, fontSize: 13 },
  undoBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  undoBtnText: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 12 },
  deckWrap: { flex: 1, minHeight: 0, paddingHorizontal: SPACING.lg, paddingBottom: 12, overflow: 'hidden' },
  stackStage: { flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' },
  peekCard: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  peekPhoto: { width: '100%', height: 340 },
  peekMeta: { padding: 16, gap: 6 },
  peekName: { fontFamily: FONTS.extrabold, fontSize: 22 },
  peekSub: { fontFamily: FONTS.medium, fontSize: 13 },
  emptyCard: { flex: 1, borderRadius: RADII.xl, borderWidth: 1, padding: 28, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontFamily: FONTS.extrabold, fontSize: 19, textAlign: 'center' },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 8 },
});
