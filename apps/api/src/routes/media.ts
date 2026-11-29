import { Hono } from 'hono';
import { z } from 'zod';
import { dbMiddleware, requireAuth } from '../middleware/auth';
import { createSignedUpload } from '../services/storageProvider';
import type { AppEnv } from '../types';

const UploadSigSchema = z.object({
  purpose: z.enum(['avatar', 'photo', 'story', 'chat', 'verification']),
});

export const mediaRoutes = new Hono<AppEnv>();
mediaRoutes.use('*', requireAuth, dbMiddleware);

mediaRoutes.post('/upload-signature', async (c) => {
  const { sub } = c.get('authUser');
  const body = await c.req.json().catch(() => null);
  const parsed = UploadSigSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Geçersiz yükleme amacı.' }, 400);
  }

  const config = await createSignedUpload(c.env, sub, parsed.data.purpose);
  return c.json(config);
});
