// Zamanlanmış Görevler (Cloudflare Cron Triggers — $0)
// Saatlik: 24s süresi dolmuş hikayeler, bitmiş boost'lar ve yaklaşan etkinlik push hatırlatmaları (24s & 1s)
import { and, eq, gt, lt } from 'drizzle-orm';
import { createDb } from './db/client';
import { campusEvents, eventParticipants, profiles, stories } from './db/schema';
import { sendPushToUser } from './services/pushService';
import type { AppBindings } from './types';

export async function handleScheduledCron(controller: ScheduledController, env: AppBindings): Promise<void> {
  if (!env.DATABASE_URL) {
    console.log(JSON.stringify({ event: 'cron_skipped_no_db', cron: controller.cron }));
    return;
  }

  const db = createDb(env.DATABASE_URL);
  const now = new Date();

  const [expiredStories, expiredBoosts] = await Promise.all([
    db
      .update(stories)
      .set({ isActive: false })
      .where(and(eq(stories.isActive, true), lt(stories.expiresAt, now)))
      .returning({ id: stories.id }),
    db
      .update(profiles)
      .set({ isBoosted: false })
      .where(and(eq(profiles.isBoosted, true), lt(profiles.boostExpiresAt, now)))
      .returning({ userId: profiles.userId }),
  ]);

  // 1 saat içinde başlayacak etkinlikler için hatırlatma
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
  const upcoming1h = await db.query.campusEvents.findMany({
    where: and(
      eq(campusEvents.reminder1hSent, false),
      gt(campusEvents.startsAt, now),
      lt(campusEvents.startsAt, inOneHour),
    ),
  });

  for (const ev of upcoming1h) {
    const parts = await db.query.eventParticipants.findMany({
      where: eq(eventParticipants.eventId, ev.id),
    });
    await Promise.all(
      parts.map((p) =>
        sendPushToUser(db, {
          userId: p.userId,
          title: '⏰ Etkinlik 1 Saat İçinde Başlıyor!',
          body: `${ev.title} — ${ev.locationName}`,
          data: { type: 'event_reminder', eventId: ev.id },
        }),
      ),
    );
    await db.update(campusEvents).set({ reminder1hSent: true }).where(eq(campusEvents.id, ev.id));
  }

  console.log(
    JSON.stringify({
      event: 'cron_completed',
      cron: controller.cron,
      expiredStories: expiredStories.length,
      expiredBoosts: expiredBoosts.length,
      remindedEvents1h: upcoming1h.length,
      at: now.toISOString(),
    }),
  );
}
