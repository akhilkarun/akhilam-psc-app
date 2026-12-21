import { appConfig } from '../config/app.config';
import { useAuthStore } from '../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';
import { apiRequest } from './apiClient';

type ChannelListener = (event: string, data: Record<string, unknown>) => void;

class ReverbClient {
  private ws: WebSocket | null = null;
  private socketId: string | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectAttempt = 0;
  private intentionalClose = false;
  private connectionEpoch = 0;
  private subscriptions = new Map<string, Set<ChannelListener>>();
  private subscribedChannels = new Set<string>();

  connect(): void {
    const { accessToken, isAuthenticated, isGuest } = useAuthStore.getState();
    if (!isAuthenticated || isGuest || !accessToken) {
      return;
    }

    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.intentionalClose = false;
    const { scheme, host, port, appKey } = appConfig.reverb;
    const url = `${scheme}://${host}:${port}/app/${appKey}?protocol=7&client=js&version=8.4.0&flash=false`;

    try {
      const socket = new WebSocket(url);
      this.ws = socket;

      socket.onopen = () => {
        this.reconnectAttempt = 0;
      };

      socket.onmessage = (event) => {
        this.handleMessage(String(event.data ?? ''));
      };

      socket.onerror = () => {
        useNotificationStore.getState().setRealtimeConnected(false);
      };

      socket.onclose = () => {
        this.cleanupSocketState();
        if (!this.intentionalClose) {
          this.scheduleReconnect();
        }
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    this.intentionalClose = true;
    this.connectionEpoch += 1;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.cleanupSocketState();
  }

  subscribe(channelName: string, listener: ChannelListener): () => void {
    let listeners = this.subscriptions.get(channelName);
    if (!listeners) {
      listeners = new Set();
      this.subscriptions.set(channelName, listeners);
    }
    listeners.add(listener);

    if (this.socketId && !this.subscribedChannels.has(channelName)) {
      this.authorizeAndSubscribe(channelName).catch(() => undefined);
    } else if (!this.ws) {
      this.connect();
    }

    return () => {
      const current = this.subscriptions.get(channelName);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.subscriptions.delete(channelName);
        this.subscribedChannels.delete(channelName);
        this.sendRaw({
          event: 'pusher:unsubscribe',
          data: { channel: channelName },
        });
      }
    };
  }

  private cleanupSocketState(): void {
    this.socketId = null;
    this.subscribedChannels.clear();
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    useNotificationStore.getState().setRealtimeConnected(false);
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    const { isAuthenticated, isGuest } = useAuthStore.getState();
    if (!isAuthenticated || isGuest) return;

    const delay = Math.min(30000, 1000 * 2 ** this.reconnectAttempt);
    this.reconnectAttempt += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private handleMessage(raw: string): void {
    let parsed: { event?: string; channel?: string; data?: unknown };
    try {
      parsed = JSON.parse(raw) as { event?: string; channel?: string; data?: unknown };
    } catch {
      return;
    }

    const eventName = parsed.event ?? '';
    const data = this.parseData(parsed.data);

    if (eventName === 'pusher:connection_established') {
      const sid = typeof data.socket_id === 'string' ? data.socket_id : null;
      this.socketId = sid;
      useNotificationStore.getState().setRealtimeConnected(Boolean(sid));
      this.startHeartbeat();
      for (const channelName of this.subscriptions.keys()) {
        this.authorizeAndSubscribe(channelName).catch(() => undefined);
      }
      return;
    }

    if (eventName === 'pusher:ping') {
      this.sendRaw({ event: 'pusher:pong', data: {} });
      return;
    }

    if (eventName === 'pusher_internal:subscription_succeeded' && parsed.channel) {
      this.subscribedChannels.add(parsed.channel);
      return;
    }

    if (parsed.channel) {
      const listeners = this.subscriptions.get(parsed.channel);
      if (listeners) {
        for (const fn of listeners) {
          fn(eventName, data);
        }
      }
    }
  }

  private async authorizeAndSubscribe(channelName: string): Promise<void> {
    const activeSocketId = this.socketId;
    const epoch = this.connectionEpoch;
    if (!activeSocketId) return;

    if (!channelName.startsWith('private-') && !channelName.startsWith('presence-')) {
      this.sendRaw({
        event: 'pusher:subscribe',
        data: { channel: channelName },
      });
      return;
    }

    const { accessToken } = useAuthStore.getState();
    if (!accessToken) return;

    const authPayload = await apiRequest<{ auth?: string; channel_data?: string }>(
      '/api/v1/broadcasting/auth',
      {
        method: 'POST',
        body: {
          socket_id: activeSocketId,
          channel_name: channelName,
        },
      },
    );

    if (
      epoch !== this.connectionEpoch ||
      this.socketId !== activeSocketId ||
      !this.subscriptions.has(channelName)
    ) {
      return;
    }

    if (!authPayload.auth) return;

    this.sendRaw({
      event: 'pusher:subscribe',
      data: {
        channel: channelName,
        auth: authPayload.auth,
        ...(authPayload.channel_data ? { channel_data: authPayload.channel_data } : {}),
      },
    });
  }

  private startHeartbeat(): void {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => {
      this.sendRaw({ event: 'pusher:ping', data: {} });
    }, 25000);
  }

  private sendRaw(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private parseData(raw: unknown): Record<string, unknown> {
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return raw as Record<string, unknown>;
    }
    if (typeof raw === 'string') {
      try {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          return obj as Record<string, unknown>;
        }
      } catch {
        return {};
      }
    }
    return {};
  }
}

export const reverbClient = new ReverbClient();
