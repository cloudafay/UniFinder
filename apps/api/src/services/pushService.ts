// Expo Push Notification Gönderim Servisi ($0 — APNs + FCM)
import { eq, inArray } from 'drizzle-orm';
import type { Database } from '../db/client';
import { pushTokens } from '../db/schema';

export interface PushPayload {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

interface ExpoPushTicket {
  status: 'ok' | 'error';
  details?: { error?: string };
}

export async function sendPushToUser(db: Database, payload: PushPayload): Promise<void> {
  const rows = await db.query.pushTokens.findMany({
    where: eq(pushTokens.userId, payload.userId),
  });

  if (rows.length === 0) return;

  const messages = rows.map((row) => ({
    to: row.expoPushToken,
    sound: 'default' as const,
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
  }));

  try {
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    if (!res.ok) return;
    const json = (await res.json()) as { data?: ExpoPushTicket[] };
    const staleTokens: string[] = [];

    (json.data ?? []).forEach((ticket, idx) => {
      const tokenRow = rows[idx];
      if (ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered' && tokenRow) {
        staleTokens.push(tokenRow.expoPushToken);
      }
    });

    if (staleTokens.length > 0) {
      await db.delete(pushTokens).where(inArray(pushTokens.expoPushToken, staleTokens));
    }
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'expo_push_error',
        userId: payload.userId,
        message: err instanceof Error ? err.message : 'unknown',
      }),
    );
  }
}
