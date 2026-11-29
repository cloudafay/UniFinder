// Gelişmiş Kampüs Keşif Filtreleri Modalı
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CAMPUS_INTENTS } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../src/design-system';
import { useFilterStore } from '../src/store/filterStore';
import { useCampusTheme } from '../src/store/themeStore';

const RESONANCE_PRESETS = [0, 50, 65, 80];
const DISTANCE_PRESETS = [5, 15, 30, 50, 200];

export default function FiltersModalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { filters, updateFilters, resetFilters } = useFilterStore();

  const toggleIntent = (id: string) => {
    const current = filters.intents ?? [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    updateFilters({ intents: next.length ? next : undefined });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Kampüs Filtreleri</Text>
        <Pressable onPress={resetFilters}>
          <Text style={[styles.resetText, { color: colors.coral }]}>Sıfırla</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.toggleCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Sadece Kendi Üniversitem</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Yalnızca aynı kampüsteki öğrencileri göster</Text>
            </View>
            <Switch
              value={filters.sameUniversityOnly}
              onValueChange={(v) => updateFilters({ sameUniversityOnly: v })}
              trackColor={{ false: colors.border, true: colors.coral }}
            />
          </View>

          <View style={[styles.sep, { backgroundColor: colors.border }]} />

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Sadece Fotoğraf Doğrulamalı</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Canlı poz doğrulamasını geçmiş profiller</Text>
            </View>
            <Switch
              value={filters.photoVerifiedOnly}
              onValueChange={(v) => updateFilters({ photoVerifiedOnly: v })}
              trackColor={{ false: colors.border, true: colors.resonance }}
            />
          </View>

          <View style={[styles.sep, { backgroundColor: colors.border }]} />

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Müzik Marşı Olanlar</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Kampüs Marşı eklemiş profilleri öne çıkar</Text>
            </View>
            <Switch
              value={filters.hasMusicOnly}
              onValueChange={(v) => updateFilters({ hasMusicOnly: v })}
              trackColor={{ false: colors.border, true: colors.resonance }}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Minimum Kampüs Rezonansı (%)</Text>
        <View style={styles.chipRow}>
          {RESONANCE_PRESETS.map((pct) => {
            const active = filters.minResonanceScore === pct;
            return (
              <Pressable
                key={pct}
                onPress={() => updateFilters({ minResonanceScore: pct })}
                style={[styles.chip, { backgroundColor: active ? colors.resonance : colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {pct === 0 ? 'Tümü' : `%${pct}+`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Maksimum Mesafe</Text>
        <View style={styles.chipRow}>
          {DISTANCE_PRESETS.map((km) => {
            const active = filters.maxDistanceKm === km;
            return (
              <Pressable
                key={km}
                onPress={() => updateFilters({ maxDistanceKm: km })}
                style={[styles.chip, { backgroundColor: active ? colors.indigo : colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? colors.onAccent : colors.textPrimary }]}>{km} km</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Aranan Kampüs Bağı</Text>
        <View style={styles.chipRow}>
          {CAMPUS_INTENTS.map((item) => {
            const active = filters.intents?.includes(item.id) ?? false;
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleIntent(item.id)}
                style={[styles.chip, { backgroundColor: active ? colors.coral : colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {item.emoji} {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Bölüm Filtresi</Text>
        <TextInput
          value={filters.department ?? ''}
          onChangeText={(txt) => updateFilters({ department: txt.trim() || undefined })}
          placeholder="Örn: Mimarlık, Bilgisayar..."
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton title="Filtreleri Uygula" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  resetText: { fontFamily: FONTS.bold, fontSize: 14 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 32 },
  toggleCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 14, gap: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle: { fontFamily: FONTS.bold, fontSize: 14.5 },
  rowSub: { fontFamily: FONTS.regular, fontSize: 12 },
  sep: { height: 1 },
  label: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  input: { height: 48, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
