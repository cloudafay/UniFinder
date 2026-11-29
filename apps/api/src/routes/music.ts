import { Hono } from 'hono';
import { resolveSpotifyPublicLink, searchArtists, searchTracks } from '../services/musicSearchService';
import type { AppEnv } from '../types';

export const musicRoutes = new Hono<AppEnv>();

musicRoutes.get('/tracks', async (c) => {
  const q = c.req.query('q') ?? '';
  const limit = Number(c.req.query('limit') ?? 10);
  if (q.trim().length < 2) {
    return c.json({ tracks: [] });
  }
  const tracks = await searchTracks(q, Number.isFinite(limit) ? limit : 10);
  return c.json({ tracks });
});

musicRoutes.get('/artists', async (c) => {
  const q = c.req.query('q') ?? '';
  const limit = Number(c.req.query('limit') ?? 10);
  if (q.trim().length < 2) {
    return c.json({ artists: [] });
  }
  const artists = await searchArtists(q, Number.isFinite(limit) ? limit : 10);
  return c.json({ artists });
});

musicRoutes.get('/spotify-link', async (c) => {
  const url = c.req.query('url') ?? '';
  const meta = await resolveSpotifyPublicLink(url);
  if (!meta) {
    return c.json({ error: 'Geçerli bir herkese açık Spotify linki bulunamadı.' }, 400);
  }
  return c.json({ meta });
});
