import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { useCampusTheme } from '../../src/store/themeStore';

export default function ChatTab() {
  const insets = useSafeAreaInsets();
  const { colors } = useCampusTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.resonance }]}>GERÇEK ZAMANLI WEBSOCKET</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Sohbet</Text>
      </View>
      <View style={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="chatbubbles-outline" size={32} color={colors.coral} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Onaylanan eşleşmeler burada başlar</Text>
          <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
            Cloudflare Durable Objects WebSocket Hibernation altyapısı hazır — Faz 3’te anlık 1-1 ve grup sohbet ekranları buraya bağlanacak.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  body: { paddingHorizontal: SPACING.lg, marginTop: 8 },
  card: { padding: 26, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 10 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 16, textAlign: 'center' },
  cardDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
});
