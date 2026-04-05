"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { createTeacherWebSocket, createSessionWebSocket, WebSocketService } from '@/lib/api';
import type { SessionAlert } from '@/lib/api';

// ==================== Teacher WebSocket Hook ====================
export interface TeacherWSState {
  isConnected: boolean;
  countdown: number | null;
  countdownType: 'start' | 'stop' | null;
  upcomingSession: {
    timetableId: string;
    className: string;
    subjectName: string;
    minutesUntil: number;
  } | null;
  activeSessionId: string | null;
  error: string | null;
}

export function useTeacherWebSocket(teacherId: string | null) {
  const [state, setState] = useState<TeacherWSState>({
    isConnected: false,
    countdown: null,
    countdownType: null,
    upcomingSession: null,
    activeSessionId: null,
    error: null,
  });

  const wsRef = useRef<WebSocketService | null>(null);

  const cancelAutoStart = useCallback(() => {
    wsRef.current?.cancelAutoStart();
    setState((prev) => ({ ...prev, countdown: null, countdownType: null }));
  }, []);

  const extendSession = useCallback((sessionId: string, minutes: number) => {
    wsRef.current?.extendSession(sessionId, minutes);
  }, []);

  const checkTimetable = useCallback(() => {
    wsRef.current?.checkTimetable();
  }, []);

  useEffect(() => {
    if (!teacherId) return;

    wsRef.current = createTeacherWebSocket(teacherId, {
      onConnected: () => {
        setState((prev) => ({ ...prev, isConnected: true, error: null }));
      },

      onUpcomingSession: (data) => {
        setState((prev) => ({
          ...prev,
          upcomingSession: {
            timetableId: data.timetable_id,
            className: data.class_name,
            subjectName: data.subject_name,
            minutesUntil: data.minutes,
          },
        }));
      },

      onAutoStartAlert: () => {
        setState((prev) => ({ ...prev, countdownType: 'start', countdown: 5 }));
      },

      onAutoStartCountdown: (data) => {
        setState((prev) => ({ ...prev, countdown: data.countdown }));
      },

      onSessionAutoStarted: (data) => {
        setState((prev) => ({
          ...prev,
          activeSessionId: data.session_id,
          countdown: null,
          countdownType: null,
          upcomingSession: null,
        }));
      },

      onAutoStartFailed: (data) => {
        setState((prev) => ({
          ...prev,
          error: data.message,
          countdown: null,
          countdownType: null,
        }));
      },

      onAutoStopAlert: () => {
        setState((prev) => ({ ...prev, countdownType: 'stop', countdown: 5 }));
      },

      onAutoStopCountdown: (data) => {
        setState((prev) => ({ ...prev, countdown: data.countdown }));
      },

      onSessionAutoStopped: () => {
        setState((prev) => ({
          ...prev,
          activeSessionId: null,
          countdown: null,
          countdownType: null,
        }));
      },

      onSessionExtended: (data) => {
        setState((prev) => ({ ...prev, countdown: null, countdownType: null }));
        console.log(`Session extended by ${data.minutes} minutes`);
      },

      onActiveSession: (data) => {
        setState((prev) => ({ ...prev, activeSessionId: data.session_id }));
      },

      onError: (error) => {
        console.error('[TeacherWS] Error:', error);
        setState((prev) => ({ ...prev, error: 'WebSocket error occurred' }));
      },

      onDisconnected: () => {
        setState((prev) => ({ ...prev, isConnected: false }));
      },
    });

    return () => {
      wsRef.current?.disconnect();
      wsRef.current = null;
    };
  }, [teacherId]);

  return {
    ...state,
    cancelAutoStart,
    extendSession,
    checkTimetable,
  };
}

// ==================== Session WebSocket Hook ====================
export interface SessionWSState {
  isConnected: boolean;
  progress: number;
  status: string | null;
  alerts: SessionAlert[];
  error: string | null;
}

export function useSessionWebSocket(sessionId: string | null) {
  const [state, setState] = useState<SessionWSState>({
    isConnected: false,
    progress: 0,
    status: null,
    alerts: [],
    error: null,
  });

  const wsRef = useRef<WebSocketService | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    wsRef.current = createSessionWebSocket(sessionId, {
      onConnected: () => {
        setState((prev) => ({ ...prev, isConnected: true, error: null }));
      },

      onSessionState: (data) => {
        setState((prev) => ({ ...prev, status: data.status }));
      },

      onProgress: (data) => {
        setState((prev) => ({ ...prev, progress: data.progress }));
      },

      onAlert: (data) => {
        setState((prev) => ({
          ...prev,
          alerts: [...prev.alerts, data.alert],
        }));
      },

      onStatus: (data) => {
        setState((prev) => ({ ...prev, status: data.status }));
      },

      onError: (error) => {
        console.error('[SessionWS] Error:', error);
        setState((prev) => ({ ...prev, error: 'WebSocket error occurred' }));
      },

      onDisconnected: () => {
        setState((prev) => ({ ...prev, isConnected: false }));
      },
    });

    return () => {
      wsRef.current?.disconnect();
      wsRef.current = null;
    };
  }, [sessionId]);

  const clearAlerts = useCallback(() => {
    setState((prev) => ({ ...prev, alerts: [] }));
  }, []);

  return {
    ...state,
    clearAlerts,
  };
}
