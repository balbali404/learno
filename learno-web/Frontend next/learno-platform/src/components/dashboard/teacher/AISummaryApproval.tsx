"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, ShieldCheck, RotateCcw, Pencil, X, Send, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useDraftLessons } from "@/hooks/useTeacherData";
import type { Lesson } from "@/lib/api";

type ApprovalState = 'pending' | 'approved' | 'rejected';

interface AISummaryApprovalProps {
  lesson?: Lesson | null;
  onApprove?: () => void;
  onReject?: () => void;
}

export function AISummaryApproval({ lesson: propLesson, onApprove, onReject }: AISummaryApprovalProps) {
  const { lessons, isLoading, approveLesson } = useDraftLessons();
  const [state, setState] = useState<ApprovalState>('pending');
  const [editing, setEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Use prop lesson or first draft lesson from API
  const lesson = propLesson || lessons[0];

  // Generate summary text from lesson data
  const defaultText = lesson?.chapters?.map(c => c.summary || c.content || '').join('\n\n') ||
    `No AI-generated summary available yet. Complete a session to generate an AI lesson summary.`;

  const [text, setText] = useState(defaultText);
  const [draft, setDraft] = useState(defaultText);

  // Update text when lesson changes
  useEffect(() => {
    if (lesson) {
      const newText = lesson.chapters?.map(c => c.summary || c.content || '').join('\n\n') || defaultText;
      setText(newText);
      setDraft(newText);
    }
  }, [lesson, defaultText]);

  const AI_POINTS = [
    { label: 'Title', value: lesson?.title || 'N/A' },
    { label: 'Subject', value: lesson?.subject?.name || 'N/A' },
    { label: 'Difficulty', value: lesson?.difficulty || 'N/A' },
    { label: 'Chapters', value: lesson?.chapters?.length?.toString() || '0' },
    { label: 'Total XP', value: lesson?.totalXP?.toString() || '0' },
    { label: 'Duration', value: lesson?.totalDurationMin ? `${lesson.totalDurationMin} min` : 'N/A' },
  ];

  const handleApprove = async () => {
    if (editing) {
      setText(draft);
      setEditing(false);
    }

    if (lesson) {
      setIsSubmitting(true);
      try {
        await approveLesson(lesson.id);
        setState('approved');
        onApprove?.();
      } catch (err) {
        console.error('Failed to approve lesson:', err);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setState('approved');
    }
  };

  const handleReject = () => {
    setEditing(false);
    setState('rejected');
    onReject?.();
  };

  const handleReset = () => {
    setState('pending');
    setText(defaultText);
    setDraft(defaultText);
    setEditing(false);
  };

  const headerBg =
    state === 'approved' ? 'bg-green-50 border-green-100' :
    state === 'rejected' ? 'bg-slate-50 border-slate-100' :
    'bg-slate-50 border-slate-100';

  const statusBadge =
    state === 'approved' ? 'bg-green-100 text-green-700 border-green-200' :
    state === 'rejected' ? 'bg-slate-100 text-slate-600 border-slate-200' :
    'bg-amber-50 text-amber-700 border-amber-200';

  const statusLabel =
    state === 'approved' ? '✓ Approved & Published' :
    state === 'rejected' ? '✕ Revision Requested' :
    '⏳ Awaiting Approval';

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 py-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      </div>
    );
  }

  if (!lesson && lessons.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 py-12 text-center">
          <Sparkles className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No AI Summaries Pending</p>
          <p className="text-slate-400 text-sm mt-1">Complete a session to generate an AI lesson summary</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className={`px-6 py-5 border-b ${headerBg} flex items-start justify-between gap-4 transition-colors duration-500`}>
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm">
            {state === 'approved' ? <ShieldCheck size={20} className="text-green-600" />
              : state === 'rejected' ? <RotateCcw size={20} className="text-slate-400" />
              : <Sparkles size={20} className="text-[#54C3EF]" />}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-bold text-slate-800 text-base">AI Lesson Summary</span>
              <span className={`text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-full border ${statusBadge}`}>{statusLabel}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {state === 'approved' ? 'Published to student reports'
                : state === 'rejected' ? 'Not published — revision requested'
                : `Learno AI · ${lesson?.subject?.name || 'Lesson'} · Draft only`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {state === 'pending' && !editing && (
            <button onClick={() => { setDraft(text); setEditing(true); }}
              className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-[#54C3EF] hover:text-[#54C3EF] px-4 py-2 rounded-xl transition-all shadow-sm">
              <Pencil size={12} /> Edit
            </button>
          )}
          {state !== 'pending' && (
            <button onClick={handleReset}
              className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-xl transition-all shadow-sm">
              <RotateCcw size={12} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="flex flex-wrap gap-2.5 mb-6">
          {AI_POINTS.map(p => (
            <div key={p.label} className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-100 bg-slate-50/50 text-xs shadow-sm hover:border-[#54C3EF]/30 transition-colors">
              <span className="text-slate-400 font-medium">{p.label}:</span>
              <span className="font-bold text-slate-700">{p.value}</span>
            </div>
          ))}
        </div>

        {state === 'pending' && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6 shadow-sm">
            <AlertCircle size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700 leading-relaxed font-medium">
              <span className="font-bold">Review required.</span> This summary is based on live sensor data and student engagement metrics. It won't be visible to students or parents until you approve it.
            </p>
          </div>
        )}
        {state === 'approved' && (
          <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-4 mb-6 shadow-sm">
            <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-green-700 font-medium"><span className="font-bold text-green-800">Published.</span> This summary is now visible in student/guardian reports.</p>
          </div>
        )}
        {state === 'rejected' && (
          <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
            <X size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-600 font-medium"><span className="font-bold text-slate-800">Not published.</span> Revision requested. Learno AI will generate a revised summary for your next review.</p>
          </div>
        )}

        <div className="relative group">
          {editing ? (
            <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={8}
              className="w-full text-sm font-medium text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-2xl p-5 resize-none focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all shadow-inner" />
          ) : (
            <div className={`rounded-2xl p-6 border text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-line transition-all duration-500 shadow-sm ${
              state === 'approved' ? 'bg-green-50/20 border-green-100/50' :
              state === 'rejected' ? 'bg-slate-50/50 border-slate-100 opacity-60' :
              'bg-slate-50 border-slate-100'
            }`}>{text}</div>
          )}
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg opacity-90">
            <Sparkles size={10} /> AI AGENT
          </div>
        </div>

        {state === 'pending' && (
          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
            {editing && (
              <button onClick={() => { setEditing(false); setDraft(text); }}
                className="flex items-center gap-2 text-xs font-bold text-slate-500 px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all">
                <X size={14} /> Cancel
              </button>
            )}
            <div className="flex items-center gap-3 ml-auto">
              <button onClick={handleReject}
                className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-100 hover:border-slate-200 hover:bg-slate-50 px-5 py-3 rounded-xl transition-all shadow-sm">
                <RotateCcw size={14} /> Request Revision
              </button>
              <button
                onClick={handleApprove}
                disabled={isSubmitting}
                className="flex items-center gap-2 text-xs font-bold text-white bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] hover:shadow-lg hover:to-[#0ea5e9] px-6 py-3 rounded-xl transition-all active:scale-95 shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {editing ? 'Save & Approve' : 'Approve & Publish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
