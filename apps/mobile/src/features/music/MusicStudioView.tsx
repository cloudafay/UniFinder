// Müzik Stüdyosu — Canlı 30 sn Şarkı Arama/Dinleme + En Sevilen 5 Sanatçı + Türler + Spotify Linki
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { MUSIC_GENRES, type MusicAnthem, type MusicArtist, type MusicProfile } from '@unifinder/shared';
import { FONTS, MusicAnthemBar, RADII } from '../../design-system';
import { searchCampusArtists, searchCampusTracks } from '../../lib/musicApi';
import { useAudioPreview } from '../../lib/useAudioPreview';
import { useCampusTheme } from '../../store/themeStore';

interface MusicStudioViewProps {
  value: MusicProfile;
  onChange: (next: MusicProfile) => void;
}

export const MusicStudioView: React.FC<MusicStudioViewProps> = ({ value, onChange }) => {
  const { colors } = useCampusTheme();
  const audio = useAudioPreview();

  const [trackQuery, setTrackQuery] = useState('');
  const [trackResults, setTrackResults] = useState<MusicAnthem[]>([]);
  const [searchingTracks, setSearchingTracks] = useState(false);

  const [artistQuery, setArtistQuery] = useState('');
  const [artistResults, setArtistResults] = useState<MusicArtist[]>([]);
  const [searchingArtists, setSearchingArtists] = useState(false);

  const handleTrackSearch = async (text: string) => {
    setTrackQuery(text);
    if (text.trim().length < 2) {
      setTrackResults([]);
      return;
    }
    setSearchingTracks(true);
    const items = await searchCampusTracks(text);
    setTrackResults(items);
    setSearchingTracks(false);
  };

  const handleArtistSearch = async (text: string) => {
    setArtistQuery(text);
    if (text.trim().length < 2) {
      setArtistResults([]);
      return;
    }
    setSearchingArtists(true);
    const items = await searchCampusArtists(text);
    setArtistResults(items);
    setSearchingArtists(false);
  };

  const toggleArtist = (artist: MusicArtist) => {
    const exists = value.topArtists.some((a) => a.name.toLowerCase() === artist.name.toLowerCase());
    if (exists) {
      onChange({
        ...value,
        topArtists: value.topArtists.filter((a) => a.name.toLowerCase() !== artist.name.toLowerCase()),
      });
      return;
    }
    if (value.topArtists.length >= 5) return;
    onChange({ ...value, topArtists: [...value.topArtists, artist] });
  };

  const toggleGenre = (genre: string) => {
    const exists = value.favoriteGenres.includes(genre);
    if (exists) {
      onChange({ ...value, favoriteGenres: value.favoriteGenres.filter((g) => g !== genre) });
    } else if (value.favoriteGenres.length < 6) {
      onChange({ ...value, favoriteGenres: [...value.favoriteGenres, genre] });
    }
  };

  return (
    <View style={styles.wrap}>
      {/* 1. Kampüs Marşı (30 sn Önizlemeli) */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>1. Kampüs Marşın (30 sn Dinlenebilir)</Text>
        <Text style={[styles.sectionSub, { color: colors.textSecondary }]}>
          Profilini gören öğrenciler bu şarkıyı tek dokunuşla 30 sn dinleyip şarkına tepki verebilir.
        </Text>

        {value.anthem && (
          <MusicAnthemBar
            title={value.anthem.title}
            artistName={value.anthem.artistName}
            isPlaying={audio.activeTrackId === value.anthem.trackId && audio.isPlaying}
            onTogglePlay={() => audio.toggleTrack(value.anthem!.trackId, value.anthem!.previewUrl)}
          />
        )}

        <View style={[styles.searchRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={trackQuery}
            onChangeText={handleTrackSearch}
            placeholder="Şarkı veya sanatçı ara (örn: Duman, Madrigal)..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {searchingTracks && <ActivityIndicator size="small" color={colors.coral} />}
        </View>

        {trackResults.slice(0, 5).map((track) => {
          const isSelected = value.anthem?.trackId === track.trackId;
          const isThisPlaying = audio.activeTrackId === track.trackId && audio.isPlaying;
          return (
            <View
              key={track.trackId}
              style={[
                styles.trackRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: isSelected ? colors.resonance : colors.border,
                },
              ]}
            >
              {track.albumArtUrl ? (
                <Image source={{ uri: track.albumArtUrl }} style={styles.cover} contentFit="cover" />
              ) : (
                <View style={[styles.cover, { backgroundColor: colors.surfaceElevated }]} />
              )}
              <View style={styles.trackMeta}>
                <Text numberOfLines={1} style={[styles.trackTitle, { color: colors.textPrimary }]}>
                  {track.title}
                </Text>
                <Text numberOfLines={1} style={[styles.trackArtist, { color: colors.textSecondary }]}>
                  {track.artistName}
                </Text>
              </View>
              {track.previewUrl && (
                <Pressable
                  onPress={() => audio.toggleTrack(track.trackId, track.previewUrl)}
                  style={[styles.iconBtn, { backgroundColor: colors.resonanceSoft }]}
                  accessibilityLabel="Önizlemeyi çal"
                >
                  <Ionicons name={isThisPlaying ? 'pause' : 'play'} size={15} color={colors.resonance} />
                </Pressable>
              )}
              <Pressable
                onPress={() => onChange({ ...value, anthem: track })}
                style={[
                  styles.pickBtn,
                  { backgroundColor: isSelected ? colors.resonance : colors.coralSoft },
                ]}
              >
                <Text style={[styles.pickText, { color: isSelected ? colors.onAccent : colors.coral }]}>
                  {isSelected ? 'Seçili' : 'Seç'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      {/* 2. En Sevilen 5 Sanatçı */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          2. En Sevdiğin Sanatçılar ({value.topArtists.length}/5)
        </Text>
        <View style={styles.chipWrap}>
          {value.topArtists.map((artist) => (
            <Pressable
              key={artist.id}
              onPress={() => toggleArtist(artist)}
              style={[styles.selectedChip, { backgroundColor: colors.coralSoft, borderColor: colors.coral }]}
            >
              <Text style={[styles.selectedChipText, { color: colors.coral }]}>{artist.name}</Text>
              <Ionicons name="close" size={14} color={colors.coral} />
            </Pressable>
          ))}
        </View>

        <View style={[styles.searchRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="mic-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={artistQuery}
            onChangeText={handleArtistSearch}
            placeholder="Sanatçı ekle (örn: Mor ve Ötesi, Arctic Monkeys)..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {searchingArtists && <ActivityIndicator size="small" color={colors.coral} />}
        </View>

        {artistResults.slice(0, 5).map((artist) => {
          const picked = value.topArtists.some((a) => a.name.toLowerCase() === artist.name.toLowerCase());
          return (
            <Pressable
              key={artist.id}
              onPress={() => toggleArtist(artist)}
              style={[
                styles.artistRow,
                { backgroundColor: colors.surface, borderColor: picked ? colors.coral : colors.border },
              ]}
            >
              <Text style={[styles.trackTitle, { color: colors.textPrimary }]}>{artist.name}</Text>
              <Ionicons
                name={picked ? 'checkmark-circle' : 'add-circle-outline'}
                size={20}
                color={picked ? colors.coral : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </View>

      {/* 3. Müzik Türleri */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          3. Müzik Türlerin ({value.favoriteGenres.length}/6)
        </Text>
        <View style={styles.chipWrap}>
          {MUSIC_GENRES.map((genre) => {
            const active = value.favoriteGenres.includes(genre);
            return (
              <Pressable
                key={genre}
                onPress={() => toggleGenre(genre)}
                style={[
                  styles.genreChip,
                  {
                    backgroundColor: active ? colors.resonance : colors.surface,
                    borderColor: active ? colors.resonance : colors.border,
                  },
                ]}
              >
                <Text style={[styles.genreText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {genre}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 4. Opsiyonel Spotify Playlist Linki */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          4. Spotify Çalma Listesi Linki (Opsiyonel)
        </Text>
        <TextInput
          value={value.spotifyPlaylistUrl ?? ''}
          onChangeText={(txt) => onChange({ ...value, spotifyPlaylistUrl: txt.trim() || null })}
          placeholder="https://open.spotify.com/playlist/..."
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.urlInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 22 },
  section: { gap: 10 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 15 },
  sectionSub: { fontFamily: FONTS.regular, fontSize: 12.5, lineHeight: 18 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontFamily: FONTS.medium, fontSize: 14 },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  cover: { width: 44, height: 44, borderRadius: 10 },
  trackMeta: { flex: 1, gap: 2 },
  trackTitle: { fontFamily: FONTS.bold, fontSize: 13.5 },
  trackArtist: { fontFamily: FONTS.regular, fontSize: 12 },
  iconBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  pickBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.pill },
  pickText: { fontFamily: FONTS.bold, fontSize: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  selectedChipText: { fontFamily: FONTS.bold, fontSize: 12.5 },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  genreChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  genreText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  urlInput: {
    height: 48,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 13.5,
  },
});
