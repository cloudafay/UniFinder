import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CampusButton, FONTS, RADII, ResonanceBadge, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useMatchStore, type ActiveMatchItem, type IncomingLikeItem } from '../../src/store/matchStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function RequestsTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { incomingRequests, approveRequest, declineRequest } = useMatchStore();
  const [matchedModal, setMatchedModal] = useState<ActiveMatchItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleApprove = (item: IncomingLikeItem) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    apiClient.post('/v1/likes/respond', { requestId: item.id, decision: 'approve' }).catch(() => undefined);
    const created = approveRequest(item.id);
    if (created) {
      setMatchedModal(created);
      setModalVisible(true);
    }
  };

  const handleDecline = (item: IncomingLikeItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    apiClient.post('/v1/likes/respond', { requestId: item.id, decision: 'decline' }).catch(() => undefined);
    declineRequest(item.id);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.coral }]}>ONAYLI EŞLEŞME KUTUSU</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Gelen İstekler ({incomingRequests.length})
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {incomingRequests.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="sparkles-outline" size={34} color={colors.coral} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Tüm istekleri inceledin</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              Sana yeni kampüs sinyali geldiğinde uyum yüzdesi ve buz kırıcı notuyla burada listelenir.
            </Text>
          </View>
        ) : (
          incomingRequests.map((item) => (
            <View
              key={item.id}
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: item.action === 'super_signal' ? colors.indigo : colors.border,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <ResonanceBadge
                  score={item.resonanceScore}
                  tier={item.resonanceScore >= 82 ? 'Efsane Rezonans' : 'Yüksek Uyum'}
                />
                {item.action === 'super_signal' && (
                  <View style={[styles.superTag, { backgroundColor: colors.indigoSoft }]}>
                    <Ionicons name="flash" size={12} color={colors.indigo} />
                    <Text style={[styles.superTagText, { color: colors.indigo }]}>Süper Sinyal</Text>
                  </View>
                )}
              </View>

              <View style={styles.personRow}>
                <Image source={{ uri: item.senderPhoto }} style={styles.avatar} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>
                    {item.senderName}, {item.senderAge}
                  </Text>
                  <Text style={[styles.dept, { color: colors.textSecondary }]}>
                    {item.department} • {item.universityShortName}
                  </Text>
                </View>
              </View>

              <View style={[styles.noteBox, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.targetLabel, { color: colors.coral }]}>{item.targetLabel}</Text>
                {item.icebreakerNote && (
                  <Text style={[styles.noteText, { color: colors.textPrimary }]}>“{item.icebreakerNote}”</Text>
                )}
              </View>

              <View style={styles.btnRow}>
                <Pressable
                  onPress={() => handleDecline(item)}
                  style={[styles.declineBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.declineText, { color: colors.textSecondary }]}>Geç</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleApprove(item)}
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

      {/* Eşleşme Kutlama Modalı */}
      <Modal
        visible={modalVisible && Boolean(matchedModal)}
        transparent
        animationType="none"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalKicker, { color: colors.resonance }]}>🎉 KAMPÜS REZONANSI ONAYLANDI</Text>
            {matchedModal?.otherUserPhoto && (
              <Image source={{ uri: matchedModal.otherUserPhoto }} style={styles.modalAvatar} contentFit="cover" />
            )}
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {matchedModal?.otherUserName} ile eşleştin!
            </Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              %{matchedModal?.resonanceScore} kampüs uyumu • Buz kırıcı notu sohbette hazır.
            </Text>
            <CampusButton
              title="Sohbete Başla"
              style={{ width: '100%' }}
              onPress={() => {
                const matchId = matchedModal?.id;
                setModalVisible(false);
                if (matchId) router.push(`/chat/${matchId}`);
              }}
            />
            <CampusButton
              title="İsteklere Devam Et"
              variant="ghost"
              style={{ width: '100%' }}
              onPress={() => setModalVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  list: { paddingHorizontal: SPACING.lg, gap: 14, paddingBottom: 32 },
  card: { borderRadius: RADII.lg, borderWidth: 1.5, padding: 16, gap: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  superTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADII.pill },
  superTagText: { fontFamily: FONTS.bold, fontSize: 11.5 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 54, height: 54, borderRadius: 18 },
  name: { fontFamily: FONTS.extrabold, fontSize: 18 },
  dept: { fontFamily: FONTS.medium, fontSize: 13 },
  noteBox: { borderRadius: RADII.md, padding: 12, gap: 4 },
  targetLabel: { fontFamily: FONTS.bold, fontSize: 11.5 },
  noteText: { fontFamily: FONTS.medium, fontSize: 14, lineHeight: 20 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  declineBtn: { flex: 1, height: 46, borderRadius: RADII.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  declineText: { fontFamily: FONTS.bold, fontSize: 14 },
  approveBtn: { flex: 2, height: 46, borderRadius: RADII.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  approveText: { fontFamily: FONTS.bold, fontSize: 14 },
  empty: { padding: 28, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 8 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(12,13,18,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', borderRadius: RADII.xl, borderWidth: 1, padding: 24, alignItems: 'center', gap: 12 },
  modalKicker: { fontFamily: FONTS.extrabold, fontSize: 11, letterSpacing: 1 },
  modalAvatar: { width: 92, height: 92, borderRadius: 32, marginVertical: 4 },
  modalTitle: { fontFamily: FONTS.extrabold, fontSize: 22, textAlign: 'center' },
  modalSub: { fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 6 },
});
