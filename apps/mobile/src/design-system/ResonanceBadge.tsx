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
  surface?: 'default' | 'overlay';
}

export const ResonanceBadge: React.FC<ResonanceBadgeProps> = ({
  score,
  tier,
  compact = false,
  surface = 'default',
}) => {
  const { colors } = useCampusTheme();
  const isHigh = score >= 68;
  const isOverlay = surface === 'overlay';

  const accent = isOverlay
    ? isHigh
      ? '#4ADE80'
      : '#FF7D5C'
    : isHigh
      ? colors.resonance
      : colors.coral;

  const pillBg = isOverlay
    ? 'rgba(12, 13, 18, 0.86)'
    : isHigh
      ? colors.resonanceSoft
      : colors.coralSoft;

  const tierColor = isOverlay ? '#FFFFFF' : colors.textPrimary;

  return (
    <View style={[styles.pill, { backgroundColor: pillBg, borderColor: accent }]}>
      <Text style={[styles.score, { color: accent }]}>%{score}</Text>
      {!compact && <Text style={[styles.tier, { color: tierColor }]}>{tier}</Text>}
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
