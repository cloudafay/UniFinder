// 60fps Reanimated 4 + GestureHandler v3 Kampüs Rezonansı Keşif Kartı
import React, { useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { CAMPUS_PROMPTS, type ResonanceResult } from '@unifinder/shared';
import { FONTS, MusicAnthemBar, RADII, ResonanceBadge } from '../../design-system';
import { useCampusTheme } from '../../store/themeStore';
import type { DiscoverCardCandidate } from './sampleDeck';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.28;

interface ResonanceCardProps {
  candidate: DiscoverCardCandidate;
  resonance: ResonanceResult;
  isTrackPlaying: boolean;
  isTrackLoading?: boolean;
  dragProgress?: SharedValue<number>;
  onToggleTrack: () => void;
  onSwipePass: () => void;
  onOpenLikeModal: (section: 'profile' | 'photo' | 'prompt' | 'anthem', label: string, refId?: string) => void;
  onSuperSignal: () => void;
}

export const ResonanceCard: React.FC<ResonanceCardProps> = ({
  candidate,
  resonance,
  isTrackPlaying,
  isTrackLoading = false,
  dragProgress,
  onToggleTrack,
  onSwipePass,
  onOpenLikeModal,
  onSuperSignal,
}) => {
  const { colors } = useCampusTheme();
  const [photoIdx, setPhotoIdx] = useState(0);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const triggerPassAnimation = () => {
    if (dragProgress) {
      dragProgress.value = withTiming(1, { duration: 220 });
    }
    translateX.value = withTiming(-SCREEN_WIDTH * 1.25, { duration: 220 }, () => {
      if (dragProgress) dragProgress.value = 0;
      runOnJS(onSwipePass)();
    });
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-14, 14])
    .failOffsetY([-22, 22])
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.18;
      if (dragProgress) {
        dragProgress.value = Math.min(1, Math.abs(e.translationX) / SWIPE_THRESHOLD);
      }
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_THRESHOLD) {
        if (dragProgress) dragProgress.value = withTiming(1, { duration: 220 });
        translateX.value = withTiming(-SCREEN_WIDTH * 1.25, { duration: 220 }, () => {
          if (dragProgress) dragProgress.value = 0;
          runOnJS(onSwipePass)();
        });
      } else if (e.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        if (dragProgress) dragProgress.value = withSpring(0);
        runOnJS(onOpenLikeModal)('profile', `${candidate.fullName} profiline eşleşme isteği gönder`);
      } else {
        translateX.value = withSpring(0, { damping: 16 });
        translateY.value = withSpring(0, { damping: 16 });
        if (dragProgress) dragProgress.value = withSpring(0, { damping: 16 });
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-9, 0, 9],
      Extrapolation.CLAMP,
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const passStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -20], [1, 0], Extrapolation.CLAMP),
  }));

  const likeStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [20, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const activePhoto = candidate.photos[photoIdx] ?? candidate.photos[0];

  const handlePhotoTap = (dir: 'prev' | 'next') => {
    if (candidate.photos.length <= 1) return;
    setPhotoIdx((prev) =>
      dir === 'next' ? (prev + 1) % candidate.photos.length : (prev - 1 + candidate.photos.length) % candidate.photos.length,
    );
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          animatedCardStyle,
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
          {/* Fotoğraf Galerisi */}
          <View style={styles.photoBox}>
            {activePhoto ? (
              <Image
                source={{ uri: activePhoto }}
                style={styles.photo}
                contentFit="cover"
                contentPosition="top"
              />
            ) : (
              <View style={[styles.photo, { backgroundColor: colors.surfaceElevated }]} />
            )}

            {/* Çoklu Fotoğraf Çubukları */}
            {candidate.photos.length > 1 && (
              <View style={styles.barsRow}>
                {candidate.photos.map((_, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.photoBar,
                      { backgroundColor: idx === photoIdx ? '#FFFFFF' : 'rgba(255,255,255,0.4)' },
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Sol / Sağ foto geçiş alanları */}
            <View style={styles.photoTapOverlay}>
              <Pressable style={styles.tapHalf} onPress={() => handlePhotoTap('prev')} accessibilityLabel="Önceki fotoğraf" />
              <Pressable style={styles.tapHalf} onPress={() => handlePhotoTap('next')} accessibilityLabel="Sonraki fotoğraf" />
            </View>

            {/* Reanimated Kaydırma Damgaları */}
            <Animated.View style={[styles.stamp, styles.stampLeft, { borderColor: '#4ADE80' }, likeStampStyle]}>
              <Text style={[styles.stampText, { color: '#4ADE80' }]}>İSTEK GÖNDER</Text>
            </Animated.View>
            <Animated.View style={[styles.stamp, styles.stampRight, { borderColor: colors.coral }, passStampStyle]}>
              <Text style={[styles.stampText, { color: colors.coral }]}>GEÇ</Text>
            </Animated.View>

            {/* Üst Rozetler — Fotoğraf üzerinde yüksek kontrastlı koyu buzlu yüzey */}
            <View style={styles.photoTopBadges}>
              <ResonanceBadge score={resonance.score} tier={resonance.tier} surface="overlay" />
              {candidate.activeBoost && (
                <View style={[styles.boostBadge, { backgroundColor: colors.indigo }]}>
                  <Ionicons name="flash" size={12} color="#FFF" />
                  <Text style={styles.boostText}>Öne Çıkan</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.nameRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.titleLine}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>
                    {candidate.fullName}, {candidate.age}
                  </Text>
                  {candidate.isPhotoVerified && (
                    <Ionicons name="checkmark-circle" size={20} color={colors.resonance} />
                  )}
                </View>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {candidate.classYear} • {candidate.department} • {candidate.universityShortName}
                  {resonance.distanceKm !== null ? ` • ${resonance.distanceKm} km` : ''}
                </Text>
              </View>
            </View>

            {candidate.bio ? <Text style={[styles.bio, { color: colors.textPrimary }]}>{candidate.bio}</Text> : null}

            {/* Neden Uyumlusunuz? */}
            <View style={[styles.whyBox, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.kicker, { color: colors.textMuted }]}>NEDEN UYUMLUSUNUZ?</Text>
              {resonance.highlights.map((h) => (
                <View key={h} style={styles.highlightRow}>
                  <Ionicons name="sparkles" size={14} color={colors.coral} />
                  <Text style={[styles.highlightText, { color: colors.textPrimary }]}>{h}</Text>
                </View>
              ))}
            </View>

            {/* 30 sn Kampüs Marşı */}
            {candidate.musicProfile.anthem && (
              <MusicAnthemBar
                title={candidate.musicProfile.anthem.title}
                artistName={candidate.musicProfile.anthem.artistName}
                isPlaying={isTrackPlaying}
                isLoading={isTrackLoading}
                onTogglePlay={onToggleTrack}
                onReactToSong={() =>
                  onOpenLikeModal(
                    'anthem',
                    `🎵 "${candidate.musicProfile.anthem!.title}" şarkısına tepki ver`,
                    candidate.musicProfile.anthem!.trackId,
                  )
                }
              />
            )}

            {/* Promptlar */}
            {candidate.prompts.map((entry) => {
              const q = CAMPUS_PROMPTS.find((p) => p.id === entry.promptId)?.question ?? 'Kampüs Sorusu';
              return (
                <View key={entry.promptId} style={[styles.promptCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.promptQ, { color: colors.textMuted }]}>{q}</Text>
                  <Text style={[styles.promptA, { color: colors.textPrimary }]}>{entry.answer}</Text>
                  <Pressable
                    onPress={() => onOpenLikeModal('prompt', `💬 "${q}" cevabına tepki ver`, entry.promptId)}
                    style={[styles.promptReact, { backgroundColor: colors.coralSoft }]}
                  >
                    <Ionicons name="chatbubble-outline" size={13} color={colors.coral} />
                    <Text style={[styles.promptReactText, { color: colors.coral }]}>Bu cevaba tepki ver & istek gönder</Text>
                  </Pressable>
                </View>
              );
            })}

            {/* 4 Eksenli Uyum Kırılımı */}
            <View style={styles.breakdownRow}>
              {[
                { label: 'Müzik', val: resonance.breakdown.music },
                { label: 'Ritim', val: resonance.breakdown.vibeDna },
                { label: 'Kampüs', val: resonance.breakdown.campusAcademic },
                { label: 'Topluluk', val: resonance.breakdown.community },
              ].map((ax) => (
                <View key={ax.label} style={[styles.axisPill, { backgroundColor: colors.surfaceElevated }]}>
                  <Text style={[styles.axisVal, { color: colors.textPrimary }]}>%{ax.val}</Text>
                  <Text style={[styles.axisLabel, { color: colors.textMuted }]}>{ax.label}</Text>
                </View>
              ))}
            </View>

            {/* Aksiyon Butonları */}
            <View style={styles.actionRow}>
              <Pressable
                onPress={triggerPassAnimation}
                style={[styles.circleBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                accessibilityLabel="Geç"
              >
                <Ionicons name="close" size={26} color={colors.textSecondary} />
              </Pressable>
              <Pressable
                onPress={onSuperSignal}
                style={[styles.circleBtn, { backgroundColor: colors.indigoSoft, borderColor: colors.indigo }]}
                accessibilityLabel="Süper Sinyal"
              >
                <Ionicons name="flash" size={23} color={colors.indigo} />
              </Pressable>
              <Pressable
                onPress={() => onOpenLikeModal('profile', `${candidate.fullName} profiline eşleşme isteği gönder`)}
                style={[styles.mainBtn, { backgroundColor: colors.coral }]}
                accessibilityLabel="İstek Gönder"
              >
                <Ionicons name="paper-plane" size={18} color={colors.onAccent} />
                <Text style={[styles.mainBtnText, { color: colors.onAccent }]}>İstek Gönder</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 0, borderRadius: RADII.xl, borderWidth: 1, overflow: 'hidden' },
  scrollBody: { paddingBottom: 20 },
  photoBox: { width: '100%', height: 340, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  barsRow: { position: 'absolute', top: 10, left: 12, right: 12, flexDirection: 'row', gap: 5 },
  photoBar: { flex: 1, height: 3, borderRadius: 2 },
  photoTapOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row' },
  tapHalf: { flex: 1 },
  photoTopBadges: { position: 'absolute', bottom: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  boostBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADII.pill },
  boostText: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 11 },
  stamp: { position: 'absolute', top: 38, borderWidth: 3, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(12,13,18,0.78)' },
  stampLeft: { left: 18 },
  stampRight: { right: 18 },
  stampText: { fontFamily: FONTS.extrabold, fontSize: 15, letterSpacing: 1 },
  body: { padding: 16, gap: 13 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontFamily: FONTS.extrabold, fontSize: 24, letterSpacing: -0.5 },
  meta: { fontFamily: FONTS.medium, fontSize: 13, marginTop: 2 },
  bio: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  whyBox: { borderRadius: RADII.md, padding: 12, gap: 6 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10, letterSpacing: 0.8 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  highlightText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 13 },
  promptCard: { borderRadius: RADII.md, borderWidth: 1, padding: 14, gap: 7 },
  promptQ: { fontFamily: FONTS.semibold, fontSize: 12 },
  promptA: { fontFamily: FONTS.bold, fontSize: 14.5, lineHeight: 21 },
  promptReact: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADII.pill, marginTop: 2 },
  promptReactText: { fontFamily: FONTS.bold, fontSize: 11.5 },
  breakdownRow: { flexDirection: 'row', gap: 8 },
  axisPill: { flex: 1, borderRadius: RADII.sm, paddingVertical: 9, alignItems: 'center', gap: 2 },
  axisVal: { fontFamily: FONTS.extrabold, fontSize: 14, fontVariant: ['tabular-nums'] },
  axisLabel: { fontFamily: FONTS.medium, fontSize: 11 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  circleBtn: { width: 52, height: 52, borderRadius: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  mainBtn: { flex: 1, height: 52, borderRadius: RADII.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  mainBtnText: { fontFamily: FONTS.bold, fontSize: 15 },
});
