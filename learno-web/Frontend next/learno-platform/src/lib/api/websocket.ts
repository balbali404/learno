// WebSocket Service for Real-time Session Data
import type { WSTeacherEvent, WSSessionEvent, SessionAlert } from './types';

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

type EventCallback<T> = (data: T) => void;

interface WebSocketConfig {
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private readonly config: Required<WebSocketConfig>;
  private eventListeners: Map<string, Set<EventCallback<unknown>>> = new Map();
  private connectionUrl: string | null = null;

  constructor(config: WebSocketConfig = {}) {
    this.config = {
      reconnectInterval: config.reconnectInterval ?? 3000,
      maxReconnectAttempts: config.maxReconnectAttempts ?? 5,
      heartbeatInterval: config.heartbeatInterval ?? 30000,
    };
  }

  // Connect to Teacher WebSocket
  connectTeacher(teacherId: string): void {
    this.connect(`${WS_BASE_URL}/ws/teacher/${teacherId}`);
  }

  // Connect to Session WebSocket
  connectSession(sessionId: string): void {
    this.connect(`${WS_BASE_URL}/ws/${sessionId}`);
  }

  private connect(url: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.disconnect();
    }

    this.connectionUrl = url;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('[WebSocket] Connected:', url);
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      this.emit('connected', { url });
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleMessage(data);
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('[WebSocket] Error:', error);
      this.emit('error', { error });
    };

    this.ws.onclose = (event) => {
      console.log('[WebSocket] Disconnected:', event.code, event.reason);
      this.stopHeartbeat();
      this.emit('disconnected', { code: event.code, reason: event.reason });

      // Attempt reconnection
      if (this.reconnectAttempts < this.config.maxReconnectAttempts && this.connectionUrl) {
        this.reconnectAttempts++;
        console.log(`[WebSocket] Reconnecting... Attempt ${this.reconnectAttempts}`);
        setTimeout(() => {
          if (this.connectionUrl) {
            this.connect(this.connectionUrl);
          }
        }, this.config.reconnectInterval);
      }
    };
  }

  disconnect(): void {
    this.connectionUrl = null;
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private handleMessage(data: WSTeacherEvent | WSSessionEvent): void {
    const { type, ...rest } = data;
    this.emit(type, rest);
    this.emit('message', data);
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      this.send({ type: 'ping' });
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Send message to WebSocket server
  send(data: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('[WebSocket] Cannot send message - not connected');
    }
  }

  // Cancel auto-start countdown
  cancelAutoStart(): void {
    this.send({ type: 'cancel_auto_start' });
  }

  // Extend session duration
  extendSession(sessionId: string, minutes: number): void {
    this.send({ type: 'extend_session', session_id: sessionId, minutes });
  }

  // Check timetable for upcoming sessions
  checkTimetable(): void {
    this.send({ type: 'check_timetable' });
  }

  // Event listener management
  on<T = unknown>(event: string, callback: EventCallback<T>): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback as EventCallback<unknown>);

    // Return unsubscribe function
    return () => {
      this.off(event, callback);
    };
  }

  off<T = unknown>(event: string, callback: EventCallback<T>): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback as EventCallback<unknown>);
    }
  }

  private emit(event: string, data: unknown): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => callback(data));
    }
  }

  // Check connection status
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Teacher WebSocket event handlers types
export interface TeacherWSHandlers {
  onConnected?: () => void;
  onUpcomingSession?: (data: { timetable_id: string; class_name: string; subject_name: string; minutes: number }) => void;
  onAutoStartAlert?: (data: { timetable_id: string; class_name: string; subject_name: string }) => void;
  onAutoStartCountdown?: (data: { countdown: number }) => void;
  onSessionAutoStarted?: (data: { session_id: string; class_name: string; subject_name: string }) => void;
  onAutoStartFailed?: (data: { message: string }) => void;
  onAutoStopAlert?: (data: { session_id: string }) => void;
  onAutoStopCountdown?: (data: { countdown: number }) => void;
  onSessionAutoStopped?: (data: { session_id: string }) => void;
  onSessionExtended?: (data: { session_id: string; minutes: number }) => void;
  onActiveSession?: (data: { session_id: string }) => void;
  onError?: (error: unknown) => void;
  onDisconnected?: () => void;
}

// Session WebSocket event handlers types
export interface SessionWSHandlers {
  onConnected?: () => void;
  onSessionState?: (data: { status: string }) => void;
  onProgress?: (data: { progress: number }) => void;
  onAlert?: (data: { alert: SessionAlert }) => void;
  onStatus?: (data: { status: string; message?: string }) => void;
  onError?: (error: unknown) => void;
  onDisconnected?: () => void;
}

// Factory function for Teacher WebSocket
export function createTeacherWebSocket(teacherId: string, handlers: TeacherWSHandlers): WebSocketService {
  const ws = new WebSocketService();

  if (handlers.onConnected) ws.on('connected', handlers.onConnected);
  if (handlers.onUpcomingSession) ws.on('upcoming_session', handlers.onUpcomingSession);
  if (handlers.onAutoStartAlert) ws.on('auto_start_alert', handlers.onAutoStartAlert);
  if (handlers.onAutoStartCountdown) ws.on('auto_start_countdown', handlers.onAutoStartCountdown);
  if (handlers.onSessionAutoStarted) ws.on('session_auto_started', handlers.onSessionAutoStarted);
  if (handlers.onAutoStartFailed) ws.on('auto_start_failed', handlers.onAutoStartFailed);
  if (handlers.onAutoStopAlert) ws.on('auto_stop_alert', handlers.onAutoStopAlert);
  if (handlers.onAutoStopCountdown) ws.on('auto_stop_countdown', handlers.onAutoStopCountdown);
  if (handlers.onSessionAutoStopped) ws.on('session_auto_stopped', handlers.onSessionAutoStopped);
  if (handlers.onSessionExtended) ws.on('session_extended', handlers.onSessionExtended);
  if (handlers.onActiveSession) ws.on('active_session', handlers.onActiveSession);
  if (handlers.onError) ws.on('error', handlers.onError);
  if (handlers.onDisconnected) ws.on('disconnected', handlers.onDisconnected);

  ws.connectTeacher(teacherId);
  return ws;
}

// Factory function for Session WebSocket
export function createSessionWebSocket(sessionId: string, handlers: SessionWSHandlers): WebSocketService {
  const ws = new WebSocketService();

  if (handlers.onConnected) ws.on('connected', handlers.onConnected);
  if (handlers.onSessionState) ws.on('session_state', handlers.onSessionState);
  if (handlers.onProgress) ws.on('progress', handlers.onProgress);
  if (handlers.onAlert) ws.on('alert', handlers.onAlert);
  if (handlers.onStatus) ws.on('status', handlers.onStatus);
  if (handlers.onError) ws.on('error', handlers.onError);
  if (handlers.onDisconnected) ws.on('disconnected', handlers.onDisconnected);

  ws.connectSession(sessionId);
  return ws;
}

// Export singleton for simple use cases
export const webSocketService = new WebSocketService();
export { WebSocketService };
