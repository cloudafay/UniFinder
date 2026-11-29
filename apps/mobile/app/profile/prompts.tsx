import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CAMPUS_PROMPTS } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useProfileStore, type PromptEntry } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function EditPromptsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { profile, setPrompts } = useProfileStore();
  const [entries, setEntries] = useState<PromptEntry[]>(profile.prompts);
  const [saving, setSaving] = useState(false);

  const togglePrompt = (promptId: string) => {
    const exists = entries.some((e) => e.promptId === promptId);
    if (exists) {
      setEntries(entries.filter((e) => e.promptId !== promptId));
    } else if (entries.length < 3) {
      setEntries([...entries, { promptId, answer: '' }]);
    }
  };

  const handleSave = async () => {
    const clean = entries.filter((e) => e.answer.trim().length >= 3);
    setSaving(true);
    try {
      setPrompts(clean);
      await apiClient.patch('/v1/profiles/me', { prompts: clean }).catch(() => undefined);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Kampüs Soruları ({entries.length}/3)</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {entries.map((entry) => {
          const prompt = CAMPUS_PROMPTS.find((p) => p.id === entry.promptId);
          return (
            <View key={entry.promptId} style={[styles.answerCard, { backgroundColor: colors.surface, borderColor: colors.coral }]}>
              <View style={styles.answerHead}>
                <Text style={[styles.promptQ, { color: colors.coral }]}>{prompt?.question}</Text>
                <Pressable onPress={() => togglePrompt(entry.promptId)}>
                  <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
              <TextInput
                value={entry.answer}
                onChangeText={(txt) =>
                  setEntries((prev) => prev.map((e) => (e.promptId === entry.promptId ? { ...e, answer: txt } : e)))
                }
                placeholder="Cevabını yaz..."
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={220}
                style={[styles.input, { color: colors.textPrimary }]}
              />
            </View>
          );
        })}

        <Text style={[styles.catalogTitle, { color: colors.textSecondary }]}>Soru Kataloğu</Text>
        {CAMPUS_PROMPTS.map((p) => {
          const active = entries.some((e) => e.promptId === p.id);
          return (
            <Pressable
              key={p.id}
              onPress={() => togglePrompt(p.id)}
              style={[
                styles.catalogItem,
                { backgroundColor: colors.surface, borderColor: active ? colors.coral : colors.border },
              ]}
            >
              <Text style={[styles.catalogText, { color: colors.textPrimary }]}>{p.question}</Text>
              <Ionicons
                name={active ? 'checkmark-circle' : 'add-circle-outline'}
                size={20}
                color={active ? colors.coral : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton title="Soruları Kaydet" loading={saving} onPress={handleSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 10, paddingBottom: 32 },
  answerCard: { padding: 14, borderRadius: RADII.md, borderWidth: 1.5, gap: 8 },
  answerHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  promptQ: { flex: 1, fontFamily: FONTS.bold, fontSize: 13 },
  input: { minHeight: 56, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  catalogTitle: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 10 },
  catalogItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 14, borderRadius: RADII.md, borderWidth: 1 },
  catalogText: { flex: 1, fontFamily: FONTS.medium, fontSize: 13.5 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
