import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, ResonanceBadge, SPACING } from '../../src/design-system';
import { useCampusTheme } from '../../src/store/themeStore';

interface IncomingItem {
  id: string;
  name: string;
  uni: string;
  dept: string;
  score: number;
  target: string;
  note: string;
}

const INITIAL_REQUESTS: IncomingItem[] = [
  {
    id: 'r1',
    name: 'Mert Arslan, 22',
    uni: 'İTÜ',
    dept: 'Yazılım Mühendisliği',
    score: 89,
    target: '🎵 Kampüs Marşına tepki verdi',
    note: 'Duman konserine geçen ay gittim, Taşkışla kahve molasına varım!',
  },
  {
    id: 'r2',
    name: 'Ece Demir, 20',
    uni: 'BOÜN',
    dept: 'Psikoloji',
    score: 76,
    target: '💬 Prompt cevabını beğendi',
    note: 'Vize haftası kütüphane ekibine beni de ekle :)',
  },
];

export default function RequestsTab() {
  const insets = useSafeAreaInsets();
  const { colors } = useCampusTheme();
  const [items, setItems] = useState(INITIAL_REQUESTS);
  const [banner, setBanner] = useState<string | null>(null);

  const handleDecision = (item: IncomingItem, approved: boolean) => {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    setBanner(
      approved
        ? `🎉 ${item.name.split(',')[0]} ile eşleştin! Buz kırıcı notuyla sohbet açıldı.`
        : `${item.name.split(',')[0]} isteği geçildi.`,
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.coral }]}>ONAYLI EŞLEŞME KUTUSU</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Gelen İstekler</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {banner && (
          <View style={[styles.banner, { backgroundColor: colors.resonanceSoft }]}>
            <Text style={[styles.bannerText, { color: colors.resonance }]}>{banner}</Text>
          </View>
        )}

        {items.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="sparkles-outline" size={32} color={colors.coral} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Tüm istekleri inceledin</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              Yeni öğrenciler sana sinyal gönderdiğinde uyum skorlarıyla burada görünecek.
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <ResonanceBadge
                  score={item.score}
                  tier={item.score >= 82 ? 'Efsane Rezonans' : 'Yüksek Uyum'}
                />
                <Text style={[styles.uniTag, { color: colors.indigo }]}>{item.uni}</Text>
              </View>
              <Text style={[styles.name, { color: colors.textPrimary }]}>{item.name}</Text>
              <Text style={[styles.dept, { color: colors.textSecondary }]}>{item.dept}</Text>
              <View style={[styles.noteBox, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.targetLabel, { color: colors.coral }]}>{item.target}</Text>
                <Text style={[styles.noteText, { color: colors.textPrimary }]}>“{item.note}”</Text>
              </View>
              <View style={styles.btnRow}>
                <Pressable
                  onPress={() => handleDecision(item, false)}
                  style={[styles.declineBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.declineText, { color: colors.textSecondary }]}>Geç</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleDecision(item, true)}
                  style={[styles.approveBtn, { backgroundColor: colors.resonance }]}
                >
                  <Ionicons name="checkmark" size={18} color={colors.onAccent} />
                  <Text style={[styles.approveText, { color: colors.onAccent }]}>Onayla & Eşleş</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  list: { paddingHorizontal: SPACING.lg, gap: 14, paddingBottom: 32 },
  banner: { padding: 13, borderRadius: RADII.md },
  bannerText: { fontFamily: FONTS.bold, fontSize: 13 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  uniTag: { fontFamily: FONTS.extrabold, fontSize: 12 },
  name: { fontFamily: FONTS.extrabold, fontSize: 19, marginTop: 2 },
  dept: { fontFamily: FONTS.medium, fontSize: 13 },
  noteBox: { borderRadius: RADII.md, padding: 12, gap: 4, marginTop: 4 },
  targetLabel: { fontFamily: FONTS.bold, fontSize: 11.5 },
  noteText: { fontFamily: FONTS.medium, fontSize: 14, lineHeight: 20 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  declineBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineText: { fontFamily: FONTS.bold, fontSize: 14 },
  approveBtn: {
    flex: 2,
    height: 46,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveText: { fontFamily: FONTS.bold, fontSize: 14 },
  empty: { padding: 28, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 8 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
});
