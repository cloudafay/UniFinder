// İmza UI Bileşeni: Kampüs Rezonansı Uyum Halkası / Rozeti
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ResonanceTier } from '@unifinder/shared';
import { FONTS, RADII } from './tokens';
import { useCampusTheme } from '../store/themeStore';

interface ResonanceBadgeProps {
  score: number;
  tier: ResonanceTier;
  compact?: boolean;
}

export const ResonanceBadge: React.FC<ResonanceBadgeProps> = ({ score, tier, compact = false }) => {
  const { colors } = useCampusTheme();
  const isHigh = score >= 68;
  const accent = isHigh ? colors.resonance : colors.coral;
  const softBg = isHigh ? colors.resonanceSoft : colors.coralSoft;

  return (
    <View style={[styles.pill, { backgroundColor: softBg, borderColor: accent }]}>
      <Text style={[styles.score, { color: accent }]}>%{score}</Text>
      {!compact && <Text style={[styles.tier, { color: colors.textPrimary }]}>{tier}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  score: {
    fontFamily: FONTS.extrabold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  tier: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
});
