"use client";

import React, { useEffect, useState } from "react";
import { TeacherStatCards } from "@/components/dashboard/teacher/StatCards";
import { EngagementTrend } from "@/components/dashboard/teacher/EngagementTrend";
import { AttentionSplit } from "@/components/dashboard/teacher/AttentionSplit";
import { ClassroomEnvironment } from "@/components/dashboard/teacher/ClassroomEnvironment";
import { LiveAlerts } from "@/components/dashboard/teacher/LiveAlerts";
import { NeedsSupport } from "@/components/dashboard/teacher/NeedsSupport";
import { Suggestions } from "@/components/dashboard/teacher/Suggestions";
import { ClassOverviewTable } from "@/components/dashboard/teacher/ClassOverviewTable";
import { AISummaryApproval } from "@/components/dashboard/teacher/AISummaryApproval";
import { useAuth } from "@/contexts/AuthContext";
import { useTeacherDashboard, useSessions, useSessionDetails } from "@/hooks/useTeacherData";
import { useTeacherWebSocket, useSessionWebSocket } from "@/hooks/useWebSocket";
import { Loader2, AlertTriangle, RefreshCw } from "lucide-react";
import { learnoApi } from "@/lib/api";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError, refetch: refetchDashboard } = useTeacherDashboard();
  const { sessions, currentSession, isLoading: sessionsLoading, refetch: refetchSessions } = useSessions();
  const { session, alerts, isLoading: sessionLoading } = useSessionDetails(currentSession?.id || null);

  // WebSocket connections
  const teacherWS = useTeacherWebSocket(user?.id || null);
  const sessionWS = useSessionWebSocket(currentSession?.id || null);

  // Session timer state
  const [timeRemaining, setTimeRemaining] = useState<string>("--:--");
  const [isEndingSession, setIsEndingSession] = useState(false);

  // Calculate time remaining for current session
  useEffect(() => {
    if (!currentSession?.actualStart || !currentSession?.scheduledDurationMinutes) {
      setTimeRemaining("--:--");
      return;
    }

    const calculateTime = () => {
      const start = new Date(currentSession.actualStart!).getTime();
      const duration = currentSession.scheduledDurationMinutes! * 60 * 1000;
      const end = start + duration;
      const now = Date.now();
      const remaining = end - now;

      if (remaining <= 0) {
        setTimeRemaining("00:00");
        return;
      }

      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setTimeRemaining(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [currentSession]);

  // Handle auto-start countdown
  useEffect(() => {
    if (teacherWS.countdown !== null && teacherWS.countdownType === 'start') {
      // Show countdown UI
    }
  }, [teacherWS.countdown, teacherWS.countdownType]);

  const handleEndSession = async () => {
    if (!currentSession?.id) return;

    setIsEndingSession(true);
    try {
      await learnoApi.stopSession(currentSession.id, 'Manual end');
      refetchSessions();
    } catch (err) {
      console.error('Failed to end session:', err);
    } finally {
      setIsEndingSession(false);
    }
  };

  const handleExtendSession = () => {
    if (currentSession?.id) {
      teacherWS.extendSession(currentSession.id, 15);
    }
  };

  // Format today's date
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Get teacher name
  const teacherName = dashboardData?.teacher?.fullName?.split(' ')[0] || user?.fullName?.split(' ')[0] || 'Teacher';

  // Get session info
  const sessionClass = currentSession?.class?.name || dashboardData?.nextSession?.class?.name || 'No Active Session';
  const sessionSubject = currentSession?.subject?.name || dashboardData?.nextSession?.subject?.name || '';
  const hasActiveSession = !!currentSession;

  if (dashboardLoading && sessionsLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#54C3EF]" />
          <p className="text-slate-400 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3 text-center">
          <AlertTriangle className="w-10 h-10 text-amber-500" />
          <p className="text-slate-600 font-medium">Failed to load dashboard</p>
          <p className="text-slate-400 text-sm">{dashboardError.message}</p>
          <button
            onClick={() => {
              refetchDashboard();
              refetchSessions();
            }}
            className="mt-2 flex items-center gap-2 px-4 py-2 bg-[#54C3EF] text-white rounded-lg font-medium text-sm hover:bg-[#3BA8D8] transition-colors"
          >
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      {/* WebSocket Auto-Start Countdown Overlay */}
      {teacherWS.countdown !== null && teacherWS.countdownType === 'start' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center max-w-md mx-4 shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-[#54C3EF]/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl font-black text-[#54C3EF]">{teacherWS.countdown}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Session Starting...</h3>
            <p className="text-slate-500 mb-6">
              {teacherWS.upcomingSession?.className} - {teacherWS.upcomingSession?.subjectName}
            </p>
            <button
              onClick={() => teacherWS.cancelAutoStart()}
              className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
            >
              Cancel Auto-Start
            </button>
          </div>
        </div>
      )}

      {/* Welcome Banner */}
      <div className={`${hasActiveSession ? 'bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8]' : 'bg-gradient-to-r from-slate-600 to-slate-500'} rounded-2xl px-8 py-7 text-white relative overflow-hidden shadow-lg ${hasActiveSession ? 'shadow-[#54C3EF]/20' : 'shadow-slate-500/20'}`}>
        <div className="absolute right-0 top-0 w-64 h-full opacity-15 pointer-events-none">
          <div className="absolute top-4 right-10 w-32 h-32 rounded-full bg-white/40 blur-2xl" />
          <div className="absolute bottom-2 right-4 w-20 h-20 rounded-full bg-white/30 blur-xl" />
          <div className="absolute top-1/2 left-0 w-40 h-40 rounded-full bg-white/20 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-white/80 text-xs font-bold tracking-widest uppercase mb-1">
              {hasActiveSession ? 'Session in Progress' : 'No Active Session'}
            </p>
            <h1 className="text-3xl font-black tracking-tight">Welcome back, {teacherName} 👋</h1>
            <p className="text-white/90 text-sm font-medium mt-1 inline-flex items-center gap-2">
              {hasActiveSession && (
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
              )}
              {today} {hasActiveSession && `· ${sessionSubject} ${sessionClass}`}
            </p>
          </div>
          {hasActiveSession && (
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
                <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider mb-0.5">Time Remaining</p>
                <p className="text-lg font-black text-white">{timeRemaining}</p>
              </div>
              <button
                onClick={handleExtendSession}
                className="px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all text-sm"
              >
                +15 min
              </button>
              <button
                onClick={handleEndSession}
                disabled={isEndingSession}
                className="px-6 py-3 bg-white text-[#54C3EF] font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all active:scale-95 text-sm disabled:opacity-50"
              >
                {isEndingSession ? <Loader2 size={16} className="animate-spin" /> : 'End Session'}
              </button>
            </div>
          )}
          {!hasActiveSession && dashboardData?.nextSession && (
            <div className="px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
              <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider mb-0.5">Next Session</p>
              <p className="text-sm font-bold text-white">
                {dashboardData.nextSession.subject?.name} · {dashboardData.nextSession.class?.name}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Metric Cards Row */}
      <TeacherStatCards sessionId={currentSession?.id} />

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <EngagementTrend />
        <AttentionSplit />
      </div>

      {/* Classroom Environment Section */}
      <ClassroomEnvironment />

      {/* Live Activity & Alerts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="min-h-[400px]">
          <LiveAlerts
            alerts={alerts}
            isLoading={sessionLoading}
            wsAlerts={sessionWS.alerts}
          />
        </div>
        <div className="min-h-[400px]">
          <NeedsSupport />
        </div>
        <div className="min-h-[400px]">
          <Suggestions />
        </div>
      </div>

      {/* Detailed Class Overview Table */}
      <ClassOverviewTable />

      {/* AI Summary Editor */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Post-Session Intelligence</h2>
          <div className="h-px flex-1 bg-slate-100 ml-2" />
        </div>
        <AISummaryApproval />
      </div>
    </div>
  );
}
