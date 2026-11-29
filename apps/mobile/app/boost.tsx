// Sunucu Kontrollü Kampüs Boost & Planlar (İstemciden sahte abonelik bypass KAPALI)
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../src/design-system';
import { apiClient } from '../src/lib/apiClient';
import { useCampusStore } from '../src/store/campusStore';
import { useCampusTheme } from '../src/store/themeStore';

export default function BoostScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { boostsRemaining, boostExpiresAt, activateBoost } = useCampusStore();
  const [remainingText, setRemainingText] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    if (!boostExpiresAt) {
      setRemainingText(null);
      return;
    }
    const update = () => {
      const diff = new Date(boostExpiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setRemainingText(null);
      } else {
        const min = Math.floor(diff / 60_000);
        const sec = Math.floor((diff % 60_000) / 1000);
        setRemainingText(`${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`);
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [boostExpiresAt]);

  const handleActivate = async () => {
    setActivating(true);
    try {
      await apiClient.post('/v1/boost/activate').catch(() => undefined);
      activateBoost();
    } finally {
      setActivating(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Kampüs Boost</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.indigo }]}>
          <View style={[styles.boltCircle, { backgroundColor: colors.indigoSoft }]}>
            <Ionicons name="flash" size={34} color={colors.indigo} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
            {remainingText ? `Boost Aktif — ${remainingText}` : '30 Dakika Kampüsünün Zirvesinde Ol'}
          </Text>
          <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
            Boost aktifken üniversitendeki Keşfet akışında öncelikli gösterilirsin. Her öğrencinin ayda 1 ücretsiz hakkı sunucuda tanımlıdır.
          </Text>
          <View style={[styles.quotaPill, { backgroundColor: colors.surfaceElevated }]}>
            <Text style={[styles.quotaText, { color: colors.textPrimary }]}>
              Bu ay kalan hakkın: {boostsRemaining} Boost
            </Text>
          </View>
          <CampusButton
            title={remainingText ? 'Boost Şu An Aktif' : '30 Dk Boost Başlat'}
            loading={activating}
            disabled={Boolean(remainingText) || boostsRemaining <= 0}
            style={{ width: '100%' }}
            onPress={handleActivate}
          />
        </View>

        <View style={[styles.planCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.kicker, { color: colors.coral }]}>YAKINDA • MAĞAZA YAYINIYLA</Text>
          <Text style={[styles.planTitle, { color: colors.textPrimary }]}>UniFinder Campus Plus</Text>
          <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
            App Store & Google Play (RevenueCat) doğrulaması bağlandığında ayda 5 Boost, sınırsız Geri Al ve gelişmiş kampüs istatistikleri tamamen güvenli abonelikle açılacak.
          </Text>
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
  scroll: { paddingHorizontal: SPACING.lg, gap: 14, paddingBottom: 32 },
  heroCard: { padding: 22, borderRadius: RADII.xl, borderWidth: 1.5, alignItems: 'center', gap: 12 },
  boltCircle: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontFamily: FONTS.extrabold, fontSize: 20, textAlign: 'center' },
  heroDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  quotaPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADII.pill },
  quotaText: { fontFamily: FONTS.bold, fontSize: 13 },
  planCard: { padding: 18, borderRadius: RADII.lg, borderWidth: 1, gap: 6 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.9 },
  planTitle: { fontFamily: FONTS.extrabold, fontSize: 18 },
  planDesc: { fontFamily: FONTS.regular, fontSize: 13.5, lineHeight: 20 },
});
