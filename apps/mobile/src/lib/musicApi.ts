// Evrensel Müzik Arama (Backend API -> erişilemezse doğrudan keyless iTunes Search API fallback)
import type { MusicAnthem, MusicArtist } from '@unifinder/shared';
import { apiClient } from './apiClient';

interface ItunesItem {
  trackId?: number;
  trackName?: string;
  artistId?: number;
  artistName?: string;
  primaryGenreName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
}

export async function searchCampusTracks(query: string): Promise<MusicAnthem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  if (process.env.EXPO_PUBLIC_API_URL) {
    try {
      const res = await apiClient.get<{ tracks: MusicAnthem[] }>(
        `/v1/music/tracks?q=${encodeURIComponent(trimmed)}&limit=12`,
        false,
      );
      if (res.tracks.length > 0) return res.tracks;
    } catch {
      // API erişilemezse doğrudan herkese açık iTunes Search API kullan
    }
  }

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&country=TR&entity=song&limit=12`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const data = (await r.json()) as { results?: ItunesItem[] };
    return (data.results ?? [])
      .filter((x) => x.trackId && x.trackName && x.artistName)
      .map((x) => ({
        trackId: String(x.trackId),
        title: x.trackName!,
        artistName: x.artistName!,
        albumArtUrl: x.artworkUrl100?.replace('100x100bb', '300x300bb'),
        previewUrl: x.previewUrl,
        source: 'itunes' as const,
      }));
  } catch {
    return [];
  }
}

export async function searchCampusArtists(query: string): Promise<MusicArtist[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  if (process.env.EXPO_PUBLIC_API_URL) {
    try {
      const res = await apiClient.get<{ artists: MusicArtist[] }>(
        `/v1/music/artists?q=${encodeURIComponent(trimmed)}&limit=10`,
        false,
      );
      if (res.artists.length > 0) return res.artists;
    } catch {
      // Fallback
    }
  }

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&country=TR&entity=musicArtist&limit=10`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const data = (await r.json()) as { results?: ItunesItem[] };
    return (data.results ?? [])
      .filter((x) => x.artistId && x.artistName)
      .map((x) => ({
        id: `itunes:${x.artistId}`,
        name: x.artistName!,
        genres: x.primaryGenreName ? [x.primaryGenreName] : [],
      }));
  } catch {
    return [];
  }
}
