import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, type AppStateStatus, type NativeEventSubscription } from 'react-native';
import { apiRequest } from './apiClient';
import { type ActivityDailySummary, useActivityStore } from '../stores/activityStore';
import type { ApiSuccessEnvelope } from '../types';

const QUEUE_STORAGE_KEY = 'akhilam_activity_queue_v1';
const DEVICE_ID_KEY = 'akhilam_activity_device_id_v1';
const ACTIVE_SESSION_KEY = 'akhilam_activity_current_session_v1';

const HEARTBEAT_INTERVAL_MS = 30_000;
const INACTIVITY_THRESHOLD_MS = 180_000; // 3 minutes without interaction pauses counting
const MAX_QUEUE_SIZE = 50;

export type PendingActivitySession = {
  session_uuid: string;
  device_identifier: string;
  timezone: string;
  started_at: string;
  ended_at?: string;
  last_heartbeat_at: string;
  active_duration_seconds: number;
  status: 'active' | 'paused' | 'ended';
};

function generateUuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function resolveTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && tz.length > 0 ? tz : 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

export class ActivityTrackerService {
  private running = false;
  private appStateSub: NativeEventSubscription | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private currentAppState: AppStateStatus = (AppState.currentState as AppStateStatus) ?? 'active';

  private sessionUuid: string | null = null;
  private deviceId: string | null = null;
  private sessionStartedAt: string | null = null;
  private activeSegmentStartMs: number | null = null;
  private accumulatedSeconds = 0;
  private lastInteractionMs = Date.now();
  private flushing = false;

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    this.deviceId = await this.getOrCreateDeviceId();
    await this.recoverPreviousSession();
    await this.flushQueue();
    await this.fetchDailySummary();

    this.currentAppState = (AppState.currentState as AppStateStatus) ?? 'active';
    if (this.currentAppState === 'active') {
      await this.beginOrResumeSession();
    }

    this.appStateSub = AppState.addEventListener('change', (nextState) => {
      this.handleAppStateChange(nextState).catch(() => undefined);
    });
  }

  async stop(): Promise<void> {
    if (!this.running) return;
    this.running = false;

    this.clearHeartbeat();
    this.appStateSub?.remove();
    this.appStateSub = null;

    if (this.sessionUuid) {
      await this.endCurrentSession();
    }
    useActivityStore.getState().setSessionActive(false);
  }

  recordInteraction(): void {
    this.lastInteractionMs = Date.now();
    if (this.running && this.currentAppState === 'active' && this.activeSegmentStartMs === null) {
      this.activeSegmentStartMs = Date.now();
    }
  }

  getAccumulatedSeconds(): number {
    if (this.activeSegmentStartMs === null) return this.accumulatedSeconds;
    const elapsed = Math.max(0, Math.floor((Date.now() - this.activeSegmentStartMs) / 1000));
    return this.accumulatedSeconds + elapsed;
  }

  async fetchDailySummary(): Promise<ActivityDailySummary | null> {
    try {
      const tz = resolveTimezone();
      const res = await apiRequest<ApiSuccessEnvelope<ActivityDailySummary>>(
        '/api/v1/activity/daily-summary',
        { query: { timezone: tz } },
      );
      if (res.data) {
        useActivityStore.getState().applySummary(res.data);
        return res.data;
      }
      return null;
    } catch {
      return null;
    }
  }

  private async handleAppStateChange(nextState: AppStateStatus): Promise<void> {
    const prev = this.currentAppState;
    this.currentAppState = nextState;

    if (prev === 'active' && (nextState === 'background' || nextState === 'inactive')) {
      await this.pauseCurrentSession();
    } else if ((prev === 'background' || prev === 'inactive') && nextState === 'active') {
      this.lastInteractionMs = Date.now();
      await this.flushQueue();
      await this.beginOrResumeSession();
    }
  }

  private async beginOrResumeSession(): Promise<void> {
    const now = Date.now();
    const tz = resolveTimezone();
    this.lastInteractionMs = now;

    if (!this.sessionUuid) {
      this.sessionUuid = generateUuidV4();
      this.sessionStartedAt = new Date(now).toISOString();
      this.accumulatedSeconds = 0;
      this.activeSegmentStartMs = now;
      await this.persistCurrentSession('active');
      useActivityStore.getState().setSessionActive(true);

      try {
        await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/activity/sessions/start', {
          method: 'POST',
          body: {
            session_uuid: this.sessionUuid,
            device_identifier: this.deviceId,
            timezone: tz,
            started_at: this.sessionStartedAt,
          },
        });
      } catch {
        await this.enqueueSession(this.buildSnapshot('active'));
      }
    } else {
      this.activeSegmentStartMs = now;
      await this.persistCurrentSession('active');
      useActivityStore.getState().setSessionActive(true);

      try {
        const res = await apiRequest<ApiSuccessEnvelope<{ summary?: ActivityDailySummary }>>(
          '/api/v1/activity/sessions/resume',
          {
            method: 'POST',
            body: {
              session_uuid: this.sessionUuid,
              timestamp: new Date(now).toISOString(),
            },
          },
        );
        if (res.data?.summary) {
          useActivityStore.getState().applySummary(res.data.summary);
        }
      } catch {
        await this.enqueueSession(this.buildSnapshot('active'));
      }
    }

    this.startHeartbeat();
  }

  private async pauseCurrentSession(): Promise<void> {
    this.clearHeartbeat();
    this.commitActiveSegment();
    useActivityStore.getState().setSessionActive(false);

    if (!this.sessionUuid) return;
    await this.persistCurrentSession('paused');

    const snapshot = this.buildSnapshot('paused');
    try {
      const res = await apiRequest<ApiSuccessEnvelope<{ summary?: ActivityDailySummary }>>(
        '/api/v1/activity/sessions/pause',
        {
          method: 'POST',
          body: {
            session_uuid: snapshot.session_uuid,
            active_duration_seconds: snapshot.active_duration_seconds,
            timestamp: snapshot.last_heartbeat_at,
          },
        },
      );
      if (res.data?.summary) {
        useActivityStore.getState().applySummary(res.data.summary);
      }
    } catch {
      await this.enqueueSession(snapshot);
    }
  }

  private async endCurrentSession(): Promise<void> {
    this.clearHeartbeat();
    this.commitActiveSegment();
    if (!this.sessionUuid) return;

    const snapshot = this.buildSnapshot('ended');
    this.sessionUuid = null;
    this.sessionStartedAt = null;
    this.accumulatedSeconds = 0;
    this.activeSegmentStartMs = null;
    await AsyncStorage.removeItem(ACTIVE_SESSION_KEY).catch(() => undefined);

    try {
      const res = await apiRequest<ApiSuccessEnvelope<{ summary?: ActivityDailySummary }>>(
        '/api/v1/activity/sessions/end',
        {
          method: 'POST',
          body: {
            session_uuid: snapshot.session_uuid,
            active_duration_seconds: snapshot.active_duration_seconds,
            timestamp: snapshot.ended_at ?? snapshot.last_heartbeat_at,
          },
        },
      );
      if (res.data?.summary) {
        useActivityStore.getState().applySummary(res.data.summary);
      }
    } catch {
      await this.enqueueSession(snapshot);
    }
  }

  private startHeartbeat(): void {
    this.clearHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      this.sendHeartbeat().catch(() => undefined);
    }, HEARTBEAT_INTERVAL_MS);
  }

  private clearHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private async sendHeartbeat(): Promise<void> {
    if (!this.running || this.currentAppState !== 'active' || !this.sessionUuid) return;

    // Safeguard: stop accruing if screen appears unattended past threshold
    if (Date.now() - this.lastInteractionMs > INACTIVITY_THRESHOLD_MS) {
      this.commitActiveSegment();
      return;
    }

    this.commitActiveSegment();
    this.activeSegmentStartMs = Date.now();
    await this.persistCurrentSession('active');

    const snapshot = this.buildSnapshot('active');
    try {
      const res = await apiRequest<ApiSuccessEnvelope<{ summary?: ActivityDailySummary }>>(
        '/api/v1/activity/sessions/heartbeat',
        {
          method: 'POST',
          body: {
            session_uuid: snapshot.session_uuid,
            active_duration_seconds: snapshot.active_duration_seconds,
            timestamp: snapshot.last_heartbeat_at,
          },
        },
      );
      if (res.data?.summary) {
        useActivityStore.getState().applySummary(res.data.summary);
      }
    } catch {
      await this.enqueueSession(snapshot);
    }
  }

  private commitActiveSegment(): void {
    if (this.activeSegmentStartMs === null) return;
    const elapsed = Math.max(0, Math.floor((Date.now() - this.activeSegmentStartMs) / 1000));
    this.accumulatedSeconds += elapsed;
    this.activeSegmentStartMs = null;
  }

  private buildSnapshot(status: PendingActivitySession['status']): PendingActivitySession {
    const nowIso = new Date().toISOString();
    return {
      session_uuid: this.sessionUuid ?? generateUuidV4(),
      device_identifier: this.deviceId ?? 'unknown-device',
      timezone: resolveTimezone(),
      started_at: this.sessionStartedAt ?? nowIso,
      ...(status === 'ended' ? { ended_at: nowIso } : {}),
      last_heartbeat_at: nowIso,
      active_duration_seconds: this.accumulatedSeconds,
      status,
    };
  }

  private async persistCurrentSession(status: PendingActivitySession['status']): Promise<void> {
    if (!this.sessionUuid) return;
    const snapshot = this.buildSnapshot(status);
    await AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(snapshot)).catch(() => undefined);
  }

  private async recoverPreviousSession(): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
      if (!raw) return;
      const recovered = JSON.parse(raw) as PendingActivitySession;
      if (recovered?.session_uuid && recovered.active_duration_seconds > 0) {
        await this.enqueueSession({ ...recovered, status: 'ended', ended_at: recovered.last_heartbeat_at });
      }
      await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      await AsyncStorage.removeItem(ACTIVE_SESSION_KEY).catch(() => undefined);
    }
  }

  private async enqueueSession(session: PendingActivitySession): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      const existing: PendingActivitySession[] = raw ? (JSON.parse(raw) as PendingActivitySession[]) : [];
      const filtered = existing.filter((s) => s.session_uuid !== session.session_uuid);
      filtered.push(session);
      const bounded = filtered.slice(-MAX_QUEUE_SIZE);
      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(bounded));
    } catch {
      // Best-effort offline persistence
    }
  }

  async flushQueue(): Promise<void> {
    if (this.flushing) return;
    this.flushing = true;
    try {
      const raw = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      if (!raw) return;
      const queue = JSON.parse(raw) as PendingActivitySession[];
      if (!Array.isArray(queue) || queue.length === 0) return;

      const res = await apiRequest<ApiSuccessEnvelope<{ summary?: ActivityDailySummary }>>(
        '/api/v1/activity/sessions/sync',
        {
          method: 'POST',
          body: { sessions: queue },
        },
      );
      await AsyncStorage.removeItem(QUEUE_STORAGE_KEY);
      if (res.data?.summary) {
        useActivityStore.getState().applySummary(res.data.summary);
      }
    } catch {
      // Keep queue intact for next retry when connectivity returns
    } finally {
      this.flushing = false;
    }
  }

  private async getOrCreateDeviceId(): Promise<string> {
    try {
      const stored = await AsyncStorage.getItem(DEVICE_ID_KEY);
      if (stored && stored.length > 0) return stored;
      const next = `dev-${generateUuidV4()}`;
      await AsyncStorage.setItem(DEVICE_ID_KEY, next);
      return next;
    } catch {
      return `dev-${generateUuidV4()}`;
    }
  }
}

export const activityTracker = new ActivityTrackerService();
