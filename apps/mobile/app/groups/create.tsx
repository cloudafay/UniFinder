import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GROUP_CATEGORIES, type GroupCategoryId } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useCampusStore } from '../../src/store/campusStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function CreateGroupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const profile = useProfileStore((s) => s.profile);
  const addGroup = useCampusStore((s) => s.addGroup);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GroupCategoryId>('study');
  const [isPublic, setIsPublic] = useState(true);
  const [campusOnly, setCampusOnly] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (name.trim().length < 3) return;
    setSaving(true);
    try {
      const code = Math.random().toString(36).slice(2, 10).toUpperCase();
      addGroup({
        id: `grp-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        category,
        universityShortName: campusOnly ? profile.universityShortName : 'Çoklu Kampüs',
        isPublic,
        campusOnly,
        inviteCode: code,
        maxMembers: 50,
        memberCount: 1,
        isMember: true,
        myRole: 'admin',
      });

      await apiClient
        .post('/v1/groups', { name: name.trim(), description: description.trim(), category, isPublic, campusOnly, maxMembers: 50 })
        .catch(() => undefined);

      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>Kampüs Grubu Kur</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Grup adı (örn: İTÜ Yapay Zeka Kulübü)"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Grubun amacı ve kuralları..."
          placeholderTextColor={colors.textMuted}
          multiline
          style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Kategori</Text>
        <View style={styles.chipWrap}>
          {GROUP_CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[styles.chip, { backgroundColor: category === c.id ? colors.coral : colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.chipText, { color: category === c.id ? colors.onAccent : colors.textPrimary }]}>
                {c.emoji} {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.toggleCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>Herkese Açık Grup</Text>
              <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>
                Kapalıysa yalnızca davet koduyla katılım sağlanır
              </Text>
            </View>
            <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ false: colors.border, true: colors.resonance }} />
          </View>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>Sadece Kendi Üniversitem</Text>
              <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>
                Yalnızca {profile.universityShortName} öğrencileri görebilir
              </Text>
            </View>
            <Switch value={campusOnly} onValueChange={setCampusOnly} trackColor={{ false: colors.border, true: colors.coral }} />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton title="Grubu Oluştur" loading={saving} disabled={name.trim().length < 3} onPress={handleCreate} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 32 },
  label: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 4 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14.5 },
  textArea: { minHeight: 88, borderRadius: RADII.md, borderWidth: 1, padding: 14, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12 },
  toggleCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 14, gap: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleTitle: { fontFamily: FONTS.bold, fontSize: 14 },
  toggleSub: { fontFamily: FONTS.regular, fontSize: 12 },
  sep: { height: 1 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
