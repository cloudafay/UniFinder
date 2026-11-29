// Cloudflare Durable Objects WebSocket İstemcisi (Otomatik yeniden bağlanma + ping/pong)
import { API_BASE_URL } from './apiClient';
import { tokenStorage } from './secureStorage';

export interface WsIncomingMessage {
  type: 'message' | 'typing' | 'presence' | 'read' | 'pong' | 'error';
  id?: string;
  senderId?: string;
  senderName?: string;
  userId?: string;
  content?: string;
  messageType?: 'text' | 'image' | 'story_reply' | 'icebreaker';
  mediaUrl?: string | null;
  clientTempId?: string | null;
  isTyping?: boolean;
  status?: 'online' | 'offline';
  createdAt?: string;
  readAt?: string;
}

export class RoomSocketClient {
  private ws: WebSocket | null = null;
  private closedManually = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly roomPath: string,
    private readonly onEvent: (event: WsIncomingMessage) => void,
    private readonly onStatusChange?: (connected: boolean) => void,
  ) {}

  async connect(): Promise<void> {
    this.closedManually = false;
    const { accessToken } = await tokenStorage.getTokens();
    if (!accessToken) {
      this.onStatusChange?.(false);
      return;
    }

    const wsBase = API_BASE_URL.replace(/^http/, 'ws');
    const url = `${wsBase}${this.roomPath}?token=${encodeURIComponent(accessToken)}`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        this.onStatusChange?.(true);
        this.pingTimer = setInterval(() => {
          this.send({ type: 'ping' });
        }, 25_000);
      };

      this.ws.onmessage = (e) => {
        try {
          const parsed = JSON.parse(String(e.data)) as WsIncomingMessage;
          this.onEvent(parsed);
        } catch {
          // geçersiz JSON yoksayılır
        }
      };

      this.ws.onclose = () => {
        this.onStatusChange?.(false);
        this.clearTimers();
        if (!this.closedManually) {
          this.reconnectTimer = setTimeout(() => {
            this.connect().catch(() => undefined);
          }, 3_000);
        }
      };

      this.ws.onerror = () => {
        this.onStatusChange?.(false);
      };
    } catch {
      this.onStatusChange?.(false);
    }
  }

  send(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  sendTyping(isTyping: boolean): void {
    this.send({ type: 'typing', isTyping });
  }

  disconnect(): void {
    this.closedManually = true;
    this.clearTimers();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // yoksay
      }
      this.ws = null;
    }
  }

  private clearTimers(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
