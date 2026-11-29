import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { STORY_REACTION_EMOJIS } from '@unifinder/shared';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useCampusStore } from '../../src/store/campusStore';

export default function ViewStoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { storyGroups, markStoryViewed, reactToStory } = useCampusStore();

  const group = storyGroups.find((g) => g.userId === userId);
  const [slideIdx, setSlideIdx] = useState(0);
  const [sentEmoji, setSentEmoji] = useState<string | null>(null);

  const slide = group?.slides[slideIdx];
  const activeGroupId = group?.userId;
  const activeSlideId = slide?.id;

  const safeBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/campus');
  };

  useEffect(() => {
    if (activeGroupId && activeSlideId) {
      markStoryViewed(activeGroupId, activeSlideId);
      apiClient.post(`/v1/stories/${activeSlideId}/view`).catch(() => undefined);
    }
  }, [activeGroupId, activeSlideId, markStoryViewed]);

  if (!group || !slide) {
    return (
      <View style={styles.root}>
        <Pressable onPress={safeBack} style={styles.fallbackClose}>
          <Text style={styles.fallbackText}>Hikaye bulunamadı — Geri dön</Text>
        </Pressable>
      </View>
    );
  }

  const handleStep = (dir: 'prev' | 'next') => {
    if (dir === 'next') {
      if (slideIdx + 1 < group.slides.length) setSlideIdx(slideIdx + 1);
      else safeBack();
    } else if (slideIdx > 0) {
      setSlideIdx(slideIdx - 1);
    }
  };

  const handleReact = (emoji: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    reactToStory(group.userId, slide.id, emoji);
    setSentEmoji(emoji);
    apiClient.post(`/v1/stories/${slide.id}/react`, { emoji }).catch(() => undefined);
    setTimeout(() => setSentEmoji(null), 1600);
  };

  return (
    <View style={styles.root}>
      <Image source={{ uri: slide.imageUrl }} style={styles.bgImg} contentFit="cover" />
      <View style={styles.scrim} />

      {/* Sol/Sağ Dokunma Alanları */}
      <View style={styles.tapLayer}>
        <Pressable style={styles.tapZone} onPress={() => handleStep('prev')} />
        <Pressable style={styles.tapZone} onPress={() => handleStep('next')} />
      </View>

      {/* Üst İlerleme + Kullanıcı Bilgisi */}
      <View style={[styles.topOverlay, { paddingTop: insets.top + 10 }]}>
        <View style={styles.bars}>
          {group.slides.map((s, idx) => (
            <View
              key={s.id}
              style={[styles.bar, { backgroundColor: idx <= slideIdx ? '#FFFFFF' : 'rgba(255,255,255,0.35)' }]}
            />
          ))}
        </View>

        <View style={styles.userRow}>
          <Image source={{ uri: group.avatarUrl }} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{group.userName}</Text>
            <Text style={styles.userSub}>
              {group.universityShortName} • 👁️ {slide.viewCount} görüntüleme
            </Text>
          </View>
          <Pressable onPress={safeBack} style={styles.closeBtn} accessibilityLabel="Kapat">
            <Ionicons name="close" size={26} color="#FFF" />
          </Pressable>
        </View>
      </View>

      {/* Alt Açıklama & Emoji Tepkileri */}
      <View style={[styles.bottomOverlay, { paddingBottom: Math.max(insets.bottom + 12, 24) }]}>
        {slide.caption && <Text style={styles.caption}>{slide.caption}</Text>}
        {sentEmoji && <Text style={styles.feedback}>{sentEmoji} tepkin gönderildi!</Text>}
        <View style={styles.emojiBar}>
          {STORY_REACTION_EMOJIS.map((emoji) => (
            <Pressable key={emoji} onPress={() => handleReact(emoji)} style={styles.emojiBtn}>
              <Text style={styles.emojiText}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0C0D12' },
  bgImg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(12,13,18,0.28)' },
  tapLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row' },
  tapZone: { flex: 1 },
  topOverlay: { paddingHorizontal: SPACING.md, gap: 10 },
  bars: { flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 3, borderRadius: 2 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 15 },
  userName: { color: '#FFF', fontFamily: FONTS.extrabold, fontSize: 15 },
  userSub: { color: 'rgba(255,255,255,0.8)', fontFamily: FONTS.semibold, fontSize: 12 },
  closeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  bottomOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: SPACING.lg, gap: 12 },
  caption: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 16, lineHeight: 22 },
  feedback: { color: '#22C55E', fontFamily: FONTS.extrabold, fontSize: 13 },
  emojiBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(12,13,18,0.72)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  emojiBtn: { padding: 4 },
  emojiText: { fontSize: 22 },
  fallbackClose: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fallbackText: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 15 },
});
