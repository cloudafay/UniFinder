// Gerçek 30 sn Şarkı Önizleme Oynatıcısı (Expo SDK 58 expo-audio + Web uyumlu)
import { useCallback, useEffect, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

export function useAudioPreview() {
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);

  const player = useAudioPlayer(activeUrl);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (activeUrl) {
      try {
        player.play();
      } catch {
        // Oynatma izni veya ağ hatası sessizce yakalanır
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
    (trackId: string, previewUrl?: string | null) => {
      if (!previewUrl) return;

      if (activeTrackId === trackId) {
        if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setActiveTrackId(trackId);
      setActiveUrl(previewUrl);
    },
    [activeTrackId, player, status.playing],
  );

  const stop = useCallback(() => {
    try {
      player.pause();
    } catch {
      // zaten durmuş
    }
    setActiveTrackId(null);
    setActiveUrl(null);
  }, [player]);

  return {
    activeTrackId,
    isPlaying: status.playing,
    currentTime: status.currentTime,
    duration: status.duration,
    toggleTrack,
    stop,
  };
}
