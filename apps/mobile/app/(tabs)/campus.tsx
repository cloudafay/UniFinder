import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { useCampusTheme } from '../../src/store/themeStore';

const MODULES = [
  { icon: 'sunny-outline' as const, title: '24s Kampüs Hikayeleri', desc: 'Aynı üniversiteden anlık kampüs kareleri, emoji tepkileri ve DM yanıtları.' },
  { icon: 'map-outline' as const, title: 'Kampüs Etkinlikleri & Harita', desc: 'Kahve buluşmaları, hackathonlar, konser ekipleri ve güvenli Leaflet harita.' },
  { icon: 'people-outline' as const, title: 'Kulüp & Ders Grupları', desc: 'Bölüm, vize çalışma ve hobi gruplarıyla gerçek zamanlı Durable Object sohbeti.' },
];

export default function CampusTab() {
  const insets = useSafeAreaInsets();
  const { colors } = useCampusTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.indigo }]}>SOSYAL KAMPÜS MERKEZİ</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Kampüs</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        {MODULES.map((m) => (
          <View key={m.title} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.iconWrap, { backgroundColor: colors.indigoSoft }]}>
              <Ionicons name={m.icon} size={22} color={colors.indigo} />
            </View>
            <View style={styles.textWrap}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{m.title}</Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>{m.desc}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  body: { paddingHorizontal: SPACING.lg, gap: 12 },
  card: { flexDirection: 'row', gap: 14, padding: 16, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center' },
  iconWrap: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  textWrap: { flex: 1, gap: 3 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 15.5 },
  cardDesc: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 19 },
});
