// İmza UI Bileşeni: 30 sn Kampüs Marşı (Dokun-Dinle Mini Çubuk)
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, RADII } from './tokens';
import { useCampusTheme } from '../store/themeStore';

interface MusicAnthemBarProps {
  title: string;
  artistName: string;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onReactToSong?: () => void;
}

export const MusicAnthemBar: React.FC<MusicAnthemBarProps> = ({
  title,
  artistName,
  isPlaying = false,
  onTogglePlay,
  onReactToSong,
}) => {
  const { colors } = useCampusTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
      <Pressable
        onPress={onTogglePlay}
        accessibilityRole="button"
        accessibilityLabel={`${title} önizlemesini çal`}
        style={[styles.playBtn, { backgroundColor: colors.resonance }]}
      >
        <Ionicons name={isPlaying ? 'pause' : 'play'} size={16} color={colors.onAccent} />
      </Pressable>
      <View style={styles.meta}>
        <Text style={[styles.kicker, { color: colors.resonance }]}>KAMPÜS MARŞI • 30 SN ÖNİZLEME</Text>
        <Text numberOfLines={1} style={[styles.title, { color: colors.textPrimary }]}>
          {title} — {artistName}
        </Text>
      </View>
      {onReactToSong && (
        <Pressable
          onPress={onReactToSong}
          accessibilityRole="button"
          accessibilityLabel="Şarkıya tepki ver"
          style={[styles.reactBtn, { backgroundColor: colors.coralSoft }]}
        >
          <Ionicons name="musical-notes" size={16} color={colors.coral} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
  },
  reactBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
