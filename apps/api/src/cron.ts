// Zamanlanmış Görevler (Cloudflare Cron Triggers — $0)
// Saatlik: 24 saatlik süresi dolmuş hikayeleri pasifleştir & yaklaşan boost'ları kapat.
import { and, eq, lt } from 'drizzle-orm';
import { createDb } from './db/client';
import { profiles, stories } from './db/schema';
import type { AppBindings } from './types';

export async function handleScheduledCron(controller: ScheduledController, env: AppBindings): Promise<void> {
  if (!env.DATABASE_URL) {
    console.log(JSON.stringify({ event: 'cron_skipped_no_db', cron: controller.cron }));
    return;
  }

  const db = createDb(env.DATABASE_URL);
  const now = new Date();

  const expiredStories = await db
    .update(stories)
    .set({ isActive: false })
    .where(and(eq(stories.isActive, true), lt(stories.expiresAt, now)))
    .returning({ id: stories.id });

  const expiredBoosts = await db
    .update(profiles)
    .set({ isBoosted: false })
    .where(and(eq(profiles.isBoosted, true), lt(profiles.boostExpiresAt, now)))
    .returning({ userId: profiles.userId });

  console.log(
    JSON.stringify({
      event: 'cron_completed',
      cron: controller.cron,
      expiredStories: expiredStories.length,
      expiredBoosts: expiredBoosts.length,
      at: now.toISOString(),
    }),
  );
}
