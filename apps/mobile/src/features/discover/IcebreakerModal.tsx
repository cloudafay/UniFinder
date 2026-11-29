// Buz Kırıcılı Onaylı Eşleşme İsteği Modalı
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../design-system';
import { useCampusTheme } from '../../store/themeStore';

const QUICK_ICEBREAKERS = [
  'Kampüste kahve molasına ne dersin? ☕',
  'Müzik zevkimiz efsane uyuşuyor! 🎵',
  'Ortak çalışma seansı yapalım mı? 💻',
];

export interface IcebreakerContext {
  targetUserId: string;
  targetName: string;
  resonanceScore: number;
  action: 'like' | 'super_signal';
  targetSection: 'profile' | 'photo' | 'prompt' | 'anthem';
  targetRefId?: string;
  contextLabel: string;
}

interface IcebreakerModalProps {
  visible: boolean;
  context: IcebreakerContext | null;
  sending?: boolean;
  onClose: () => void;
  onSend: (note?: string) => void;
}

export const IcebreakerModal: React.FC<IcebreakerModalProps> = ({
  visible,
  context,
  sending = false,
  onClose,
  onSend,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useCampusTheme();
  const [note, setNote] = useState('');

  if (!context) return null;

  const handleConfirm = () => {
    onSend(note.trim() || undefined);
    setNote('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom + 16, 22),
            },
          ]}
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetScroll}
          >
            <View style={styles.header}>
              <View style={styles.titleWrap}>
                <Text style={[styles.kicker, { color: context.action === 'super_signal' ? colors.indigo : colors.coral }]}>
                  {context.action === 'super_signal' ? '⚡ SÜPER KAMPÜS SİNYALİ' : '✨ ONAYLI EŞLEŞME İSTEĞİ'}
                </Text>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                  {context.targetName} (%{context.resonanceScore} Uyum)
                </Text>
              </View>
              <Pressable onPress={onClose} style={styles.closeBtn} accessibilityLabel="Kapat">
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>

            <View style={[styles.contextPill, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.contextText, { color: colors.textSecondary }]}>{context.contextLabel}</Text>
            </View>

            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Kısa bir buz kırıcı not ekle (opsiyonel, onaylanınca sohbet bununla başlar)..."
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={180}
              style={[
                styles.input,
                { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary },
              ]}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRow}
            >
              {QUICK_ICEBREAKERS.map((q) => (
                <Pressable
                  key={q}
                  onPress={() => setNote(q)}
                  style={[styles.quickChip, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                >
                  <Text style={[styles.quickText, { color: colors.textPrimary }]}>{q}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </ScrollView>

          <View style={styles.footer}>
            <CampusButton
              title={note.trim() ? 'Notla İstek Gönder' : 'İsteği Gönder'}
              loading={sending}
              onPress={handleConfirm}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(12,13,18,0.58)' },
  dismissArea: { flex: 1 },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    gap: 12,
  },
  sheetScroll: { gap: 11 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  titleWrap: { gap: 2, flex: 1 },
  closeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  contextPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.sm },
  contextText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  input: {
    minHeight: 74,
    maxHeight: 112,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    fontFamily: FONTS.medium,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  quickRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  quickChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  quickText: { fontFamily: FONTS.semibold, fontSize: 11.5 },
  footer: { paddingTop: 2 },
});
