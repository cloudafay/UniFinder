// Evrensel Kampüs Müzik Arama Servisi ($0, API anahtarı yok, kullanıcı limiti yok)
// iTunes Search API + Deezer Public API (30 sn çalınabilir önizleme) + Spotify oEmbed link desteği
import type { MusicAnthem, MusicArtist } from '@unifinder/shared';

interface ItunesTrackResult {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
}

interface DeezerArtistResult {
  id?: number;
  name?: string;
  picture_medium?: string;
}

export async function searchTracks(query: string, limit = 10): Promise<MusicAnthem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&country=TR&entity=song&limit=${Math.min(limit, 20)}`;
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) return [];

  const data = (await res.json()) as { results?: ItunesTrackResult[] };
  return (data.results ?? [])
    .filter((item) => item.trackId && item.trackName && item.artistName)
    .map((item) => ({
      trackId: String(item.trackId),
      title: item.trackName!,
      artistName: item.artistName!,
      albumArtUrl: item.artworkUrl100?.replace('100x100bb', '300x300bb'),
      previewUrl: item.previewUrl,
      source: 'itunes' as const,
    }));
}

export async function searchArtists(query: string, limit = 10): Promise<MusicArtist[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(trimmed)}&limit=${Math.min(limit, 20)}`;
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) return [];

  const data = (await res.json()) as { data?: DeezerArtistResult[] };
  return (data.data ?? [])
    .filter((item) => item.id && item.name)
    .map((item) => ({
      id: `deezer:${item.id}`,
      name: item.name!,
      imageUrl: item.picture_medium,
      genres: [],
    }));
}

export interface SpotifyEmbedMeta {
  title: string;
  thumbnailUrl?: string;
  providerName: string;
  url: string;
}

export async function resolveSpotifyPublicLink(spotifyUrl: string): Promise<SpotifyEmbedMeta | null> {
  if (!/^https:\/\/open\.spotify\.com\/(playlist|track|album)\//.test(spotifyUrl)) {
    return null;
  }

  const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`);
  if (!res.ok) return null;

  const data = (await res.json()) as { title?: string; thumbnail_url?: string; provider_name?: string };
  if (!data.title) return null;

  return {
    title: data.title,
    thumbnailUrl: data.thumbnail_url,
    providerName: data.provider_name ?? 'Spotify',
    url: spotifyUrl,
  };
}
