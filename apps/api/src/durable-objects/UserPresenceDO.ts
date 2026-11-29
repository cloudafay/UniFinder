// UserPresenceDO — Kullanıcı başına anlık bildirim ve çevrimiçi durum yöneticisi
import { DurableObject } from 'cloudflare:workers';
import type { AppBindings } from '../types';

export class UserPresenceDO extends DurableObject<AppBindings> {
  constructor(ctx: DurableObjectState, env: AppBindings) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS user_state (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `);
    });
  }

  override async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('WebSocket gerekli.', { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    if (!client || !server) {
      return new Response('WebSocket oluşturulamadı.', { status: 500 });
    }

    this.ctx.acceptWebSocket(server);
    this.ctx.storage.sql.exec(
      "INSERT INTO user_state (key, value) VALUES ('last_seen', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      new Date().toISOString(),
    );

    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (message === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }));
    }
  }

  override async webSocketClose(): Promise<void> {
    this.ctx.storage.sql.exec(
      "INSERT INTO user_state (key, value) VALUES ('last_seen', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      new Date().toISOString(),
    );
  }

  async pushNotification(notification: Record<string, unknown>): Promise<boolean> {
    const sockets = this.ctx.getWebSockets();
    const serialized = JSON.stringify({ type: 'notification', data: notification });
    let delivered = false;
    for (const ws of sockets) {
      try {
        ws.send(serialized);
        delivered = true;
      } catch {
        // yoksay
      }
    }
    return delivered;
  }

  async isOnline(): Promise<boolean> {
    return this.ctx.getWebSockets().length > 0;
  }
}
