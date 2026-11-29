// ChatRoomDO — Cloudflare Durable Object (SQLite + WebSocket Hibernation API)
// 1-1 Eşleşme ve Kampüs Grup sohbetleri için sıfır uyku maliyetli gerçek zamanlı oda yöneticisi.
import { DurableObject } from 'cloudflare:workers';
import { WsClientEventSchema } from '@unifinder/shared';
import type { AppBindings } from '../types';

interface SocketAttachment {
  userId: string;
  displayName: string;
}

export class ChatRoomDO extends DurableObject<AppBindings> {
  constructor(ctx: DurableObjectState, env: AppBindings) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_events (
          seq INTEGER PRIMARY KEY AUTOINCREMENT,
          sender_id TEXT NOT NULL,
          event_type TEXT NOT NULL,
          payload TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `);
    });
  }

  override async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('WebSocket bağlantısı gerekli.', { status: 426 });
    }

    const userId = request.headers.get('X-UniFinder-User-Id');
    const displayName = request.headers.get('X-UniFinder-User-Name') ?? 'Öğrenci';
    if (!userId) {
      return new Response('Yetkisiz bağlantı.', { status: 401 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    if (!client || !server) {
      return new Response('WebSocket başlatılamadı.', { status: 500 });
    }

    this.ctx.acceptWebSocket(server, [userId]);
    const attachment: SocketAttachment = { userId, displayName };
    server.serializeAttachment(attachment);

    this.broadcast({
      type: 'presence',
      userId,
      status: 'online',
      at: new Date().toISOString(),
    }, server);

    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return;

    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    if (!attachment?.userId) {
      ws.close(1008, 'Missing identity');
      return;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(message);
    } catch {
      ws.send(JSON.stringify({ type: 'error', message: 'Geçersiz JSON yükü.' }));
      return;
    }

    const parsed = WsClientEventSchema.safeParse(parsedJson);
    if (!parsed.success) {
      ws.send(JSON.stringify({ type: 'error', message: 'Geçersiz olay şeması.' }));
      return;
    }

    const evt = parsed.data;
    if (evt.type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }));
      return;
    }

    if (evt.type === 'typing') {
      this.broadcast(
        {
          type: 'typing',
          userId: attachment.userId,
          displayName: attachment.displayName,
          isTyping: evt.isTyping,
        },
        ws,
      );
      return;
    }

    if (evt.type === 'read') {
      this.broadcast(
        {
          type: 'read',
          userId: attachment.userId,
          upToMessageId: evt.upToMessageId,
          readAt: new Date().toISOString(),
        },
        ws,
      );
      return;
    }

    if (evt.type === 'message') {
      const now = new Date().toISOString();
      const outgoing = {
        type: 'message',
        id: crypto.randomUUID(),
        senderId: attachment.userId,
        senderName: attachment.displayName,
        content: evt.content,
        messageType: evt.messageType,
        mediaUrl: evt.mediaUrl ?? null,
        clientTempId: evt.clientTempId ?? null,
        createdAt: now,
      };

      this.ctx.storage.sql.exec(
        'INSERT INTO room_events (sender_id, event_type, payload, created_at) VALUES (?, ?, ?, ?)',
        attachment.userId,
        'message',
        JSON.stringify(outgoing),
        now,
      );

      this.broadcast(outgoing);
    }
  }

  override async webSocketClose(ws: WebSocket): Promise<void> {
    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    if (attachment?.userId) {
      this.broadcast(
        {
          type: 'presence',
          userId: attachment.userId,
          status: 'offline',
          at: new Date().toISOString(),
        },
        ws,
      );
    }
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, 'Socket error');
    } catch {
      // zaten kapalı
    }
  }

  // REST rotalarından (ör. DB'ye kaydedilen mesaj sonrası) RPC ile gerçek zamanlı yayın
  async broadcastServerEvent(event: Record<string, unknown>): Promise<number> {
    return this.broadcast(event);
  }

  private broadcast(payload: Record<string, unknown>, exclude?: WebSocket): number {
    const serialized = JSON.stringify(payload);
    let sent = 0;
    for (const socket of this.ctx.getWebSockets()) {
      if (exclude && socket === exclude) continue;
      try {
        socket.send(serialized);
        sent++;
      } catch {
        // düşen bağlantı temizlenecek
      }
    }
    return sent;
  }
}
