// Gerçek 30 sn Şarkı Önizleme Oynatıcısı (Expo SDK 58 expo-audio + otomatik iTunes URL çözümleme)
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { searchCampusTracks } from './musicApi';

export function useAudioPreview() {
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
  const resolvedCacheRef = useRef<Record<string, string>>({});

  const player = useAudioPlayer(activeUrl);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (activeUrl) {
      try {
        player.play();
      } catch {
        // Tarayıcı otomatik oynatma veya ağ hatası sessizce yakalanır
      }
    }
  }, [activeUrl, player]);

  useEffect(() => {
    if (status.didJustFinish) {
      setActiveTrackId(null);
      setActiveUrl(null);
    }
  }, [status.didJustFinish]);

  const toggleTrack = useCallback(
    async (trackId: string, previewUrl?: string | null, fallbackQuery?: string) => {
      if (activeTrackId === trackId && activeUrl) {
        if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      let resolvedUrl = previewUrl || resolvedCacheRef.current[trackId] || null;

      if (!resolvedUrl && fallbackQuery) {
        setLoadingTrackId(trackId);
        try {
          const matches = await searchCampusTracks(fallbackQuery);
          const withPreview = matches.find((t) => Boolean(t.previewUrl));
          if (withPreview?.previewUrl) {
            resolvedUrl = withPreview.previewUrl;
            resolvedCacheRef.current[trackId] = resolvedUrl;
          }
        } finally {
          setLoadingTrackId((curr) => (curr === trackId ? null : curr));
        }
      }

      if (!resolvedUrl) return;

      setActiveTrackId(trackId);
      setActiveUrl(resolvedUrl);
    },
    [activeTrackId, activeUrl, player, status.playing],
  );

  const stop = useCallback(() => {
    try {
      player.pause();
    } catch {
      // zaten durmuş
    }
    setActiveTrackId(null);
    setActiveUrl(null);
    setLoadingTrackId(null);
  }, [player]);

  return {
    activeTrackId,
    loadingTrackId,
    isPlaying: status.playing,
    currentTime: status.currentTime,
    duration: status.duration,
    toggleTrack,
    stop,
  };
}
