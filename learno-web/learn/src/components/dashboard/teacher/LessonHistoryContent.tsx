'use client';

import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import {
  Clock, Users, Brain, ChevronDown, ChevronUp,
  CheckCircle, AlertCircle, RotateCcw, Search,
  Sparkles, ShieldCheck, Eye, BookOpen, BarChart2,
  Send, Pencil, X, Download,
} from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────────────

type ApprovalStatus = 'approved' | 'pending' | 'rejected';

interface Session {
  id: number; date: string; dayLabel: string; class: string;
  duration: string; topic: string; avgAttention: number; avgEngagement: number;
  studentsPresent: number; studentsTotal: number; alertsTriggered: number;
  envScore: number; approvalStatus: ApprovalStatus;
  dropMin: number | null; talkRatio: number; flaggedStudents: string[];
  aiSummary: string; engagementCurve: { t: string; e: number; a: number }[];
  topStudents: { name: string; score: number; avatar: string }[];
}

// ─── Data ──────────────────────────────────────────────────────────────────

const sessions: Session[] = [
  { id: 1, date: 'Mar 26, 2026', dayLabel: 'Yesterday', class: 'Math 4A', duration: '45 min', topic: 'Algebra Fundamentals – Linear Equations', avgAttention: 78, avgEngagement: 82, studentsPresent: 24, studentsTotal: 28, alertsTriggered: 3, envScore: 76, approvalStatus: 'pending', dropMin: 25, talkRatio: 70, flaggedStudents: ['Sofia Chen', 'Amina Diallo', 'Ethan Brooks'],
    aiSummary: `Today's session on Algebra Fundamentals showed strong overall performance. Engagement peaked at 85% during the worked examples phase (minutes 10–15). A noticeable attention dip occurred around minute 25.\n\n3 students — Sofia Chen, Amina Diallo, and Ethan Brooks — showed consistently low focus scores and may benefit from additional support.\n\nOverall lesson quality: Good. Recommended next step: open the next session with an interactive warm-up.`,
    engagementCurve: [{ t: '0m', e: 72, a: 68 }, { t: '10m', e: 85, a: 82 }, { t: '20m', e: 70, a: 65 }, { t: '25m', e: 62, a: 58 }, { t: '35m', e: 82, a: 79 }, { t: '45m', e: 84, a: 80 }],
    topStudents: [{ name: 'Lena Martins', score: 92, avatar: 'LM' }, { name: 'Lucas Weber', score: 88, avatar: 'LW' }, { name: 'Omar Khalid', score: 85, avatar: 'OK' }] },
  { id: 2, date: 'Mar 25, 2026', dayLabel: 'Mar 25', class: 'Math 3B', duration: '50 min', topic: 'Geometry – Area & Perimeter Review', avgAttention: 85, avgEngagement: 88, studentsPresent: 22, studentsTotal: 25, alertsTriggered: 1, envScore: 91, approvalStatus: 'approved', dropMin: null, talkRatio: 58, flaggedStudents: ['Marco Bianchi'],
    aiSummary: `Outstanding session on Geometry. Students showed sustained high engagement throughout. The interactive group activity at minute 15 produced the session's engagement peak (92%). Teacher talk ratio was balanced at 58%.\n\nOnly 1 student — Marco Bianchi — showed below-average focus.\n\nRecommendation: Maintain this lesson format for future geometry topics.`,
    engagementCurve: [{ t: '0m', e: 80, a: 75 }, { t: '10m', e: 87, a: 84 }, { t: '20m', e: 92, a: 89 }, { t: '30m', e: 85, a: 82 }, { t: '40m', e: 88, a: 85 }, { t: '50m', e: 86, a: 83 }],
    topStudents: [{ name: 'Priya Nair', score: 95, avatar: 'PN' }, { name: 'Javier Ruiz', score: 91, avatar: 'JR' }, { name: 'Lena Martins', score: 89, avatar: 'LM' }] },
  { id: 3, date: 'Mar 24, 2026', dayLabel: 'Mar 24', class: 'Math 5C', duration: '45 min', topic: 'Fractions – Division & Mixed Numbers', avgAttention: 71, avgEngagement: 74, studentsPresent: 26, studentsTotal: 27, alertsTriggered: 5, envScore: 62, approvalStatus: 'rejected', dropMin: 18, talkRatio: 77, flaggedStudents: ['Emma Torres', 'David Kim', 'Zara Ahmed', 'Noah Park'],
    aiSummary: `Session on Fractions showed moderate performance. Engagement peaked early (minute 8) and declined from minute 18 onward. The high teacher talk ratio (77%) may have contributed to reduced student interactivity.\n\n4 students required attention.\n\nRecommendation: Break the lesson into shorter segments with more interactive checkpoints.`,
    engagementCurve: [{ t: '0m', e: 68, a: 64 }, { t: '8m', e: 79, a: 75 }, { t: '18m', e: 65, a: 60 }, { t: '25m', e: 55, a: 52 }, { t: '35m', e: 61, a: 58 }, { t: '45m', e: 63, a: 60 }],
    topStudents: [{ name: 'Omar Khalid', score: 88, avatar: 'OK' }, { name: 'Sofia Chen', score: 80, avatar: 'SC' }, { name: 'Lucas Weber', score: 78, avatar: 'LW' }] },
  { id: 4, date: 'Mar 22, 2026', dayLabel: 'Mar 22', class: 'Math 2A', duration: '40 min', topic: 'Number Patterns & Basic Sequences', avgAttention: 88, avgEngagement: 90, studentsPresent: 20, studentsTotal: 20, alertsTriggered: 0, envScore: 95, approvalStatus: 'approved', dropMin: null, talkRatio: 52, flaggedStudents: [],
    aiSummary: `Excellent session with 100% attendance and zero alerts triggered. All students maintained high focus throughout. The balance of teacher-led instruction and student activities was optimal (52% teacher talk).\n\nNo students required additional attention.\n\nRecommendation: This session is a strong model for future lesson planning.`,
    engagementCurve: [{ t: '0m', e: 82, a: 80 }, { t: '10m', e: 87, a: 85 }, { t: '20m', e: 94, a: 92 }, { t: '30m', e: 90, a: 88 }, { t: '40m', e: 92, a: 90 }],
    topStudents: [{ name: 'Amina Diallo', score: 97, avatar: 'AD' }, { name: 'Ethan Brooks', score: 94, avatar: 'EB' }, { name: 'Priya Nair', score: 92, avatar: 'PN' }] },
  { id: 5, date: 'Mar 21, 2026', dayLabel: 'Mar 21', class: 'Math 4A', duration: '45 min', topic: 'Introduction to Variables', avgAttention: 74, avgEngagement: 77, studentsPresent: 23, studentsTotal: 28, alertsTriggered: 2, envScore: 70, approvalStatus: 'approved', dropMin: 30, talkRatio: 65, flaggedStudents: ['Ethan Brooks', 'Amina Diallo'],
    aiSummary: `Session on Introduction to Variables showed solid mid-range performance. The class connected well with visual examples in the first half, peaking at minute 12. A gradual attention decline from minute 30 suggested cognitive fatigue.\n\n2 students needed attention.\n\nRecommendation: Pre-empt the 30-minute fatigue point with a 2-minute energizer.`,
    engagementCurve: [{ t: '0m', e: 70, a: 67 }, { t: '12m', e: 82, a: 79 }, { t: '20m', e: 78, a: 74 }, { t: '30m', e: 65, a: 62 }, { t: '40m', e: 60, a: 58 }, { t: '45m', e: 63, a: 61 }],
    topStudents: [{ name: 'Lena Martins', score: 90, avatar: 'LM' }, { name: 'Omar Khalid', score: 84, avatar: 'OK' }, { name: 'Javier Ruiz', score: 76, avatar: 'JR' }] },
];

const trendData = sessions.slice().reverse().map(s => ({
  label: s.date.slice(4, 10), engagement: s.avgEngagement, attention: s.avgAttention,
}));

// ─── Approval Badge ────────────────────────────────────────────────────────

function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const cfg = {
    approved: { label: 'Approved',          cls: 'bg-green-50 text-green-700 border-green-100'   },
    pending:  { label: 'Pending Review',    cls: 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse' },
    rejected: { label: 'Revision Requested', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
  }[status];
  return <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.cls}`}>{cfg.label}</span>;
}

// ─── Inline Summary ────────────────────────────────────────────────────────

function InlineSummaryPanel({ session }: { session: Session }) {
  const [status, setStatus] = useState<ApprovalStatus>(session.approvalStatus);
  const [editing, setEditing] = useState(false);
  const [text, setText]     = useState(session.aiSummary);
  const [draft, setDraft]   = useState(session.aiSummary);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mt-4">
      <div className={`px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-100 ${status === 'approved' ? 'bg-green-50' : 'bg-slate-50'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
            {status === 'approved' ? <ShieldCheck size={15} className="text-green-600" />
              : status === 'rejected' ? <RotateCcw size={15} className="text-slate-400" />
              : <Sparkles size={15} className="text-[#54C3EF]" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-800">AI Lesson Summary</span>
              <ApprovalBadge status={status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {status === 'approved' ? 'Published to student/guardian report'
                : status === 'rejected' ? 'Not published — revision requested'
                : 'Draft only — not visible to students yet'}
            </p>
          </div>
        </div>
        {status === 'pending' && !editing && (
          <button onClick={() => { setDraft(text); setEditing(true); }}
            className="flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-all">
            <Pencil size={11} /> Edit
          </button>
        )}
        {status !== 'pending' && (
          <button onClick={() => { setStatus('pending'); setText(session.aiSummary); setDraft(session.aiSummary); setEditing(false); }}
            className="flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-all">
            <RotateCcw size={11} /> Reset
          </button>
        )}
      </div>
      <div className="px-4 pb-4 pt-3">
        {status === 'pending' && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg p-2.5 mb-3">
            <AlertCircle size={13} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700"><span className="font-semibold">Requires your approval</span> before sharing with students or guardians.</p>
          </div>
        )}
        {editing ? (
          <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={6}
            className="w-full text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3.5 resize-none focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30 focus:border-[#54C3EF] transition-all" />
        ) : (
          <div className={`text-sm text-slate-700 leading-relaxed whitespace-pre-line rounded-lg p-3.5 border ${
            status === 'approved' ? 'bg-green-50/40 border-green-100' :
            status === 'rejected' ? 'bg-slate-50 border-slate-100 opacity-60' :
            'bg-slate-50 border-slate-100'
          }`}>{text}</div>
        )}
        {status === 'pending' && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
            {editing && (
              <button onClick={() => { setEditing(false); setDraft(text); }}
                className="flex items-center gap-1 text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg transition-all hover:border-slate-300">
                <X size={12} /> Cancel
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button onClick={() => setStatus('rejected')}
                className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-all">
                <RotateCcw size={12} /> Request Revision
              </button>
              <button onClick={() => { if (editing) { setText(draft); setEditing(false); } setStatus('approved'); }}
                className="flex items-center gap-1.5 text-xs text-white font-medium bg-[#54C3EF] hover:bg-[#38b6e8] px-4 py-1.5 rounded-lg transition-all">
                <Send size={12} /> {editing ? 'Save & Approve' : 'Approve & Publish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Session Card ──────────────────────────────────────────────────────────

function SessionCard({ session }: { session: Session }) {
  const [expanded, setExpanded] = useState(session.approvalStatus === 'pending');
  const attnColor = session.avgAttention >= 80 ? 'text-green-600'  : session.avgAttention >= 65 ? 'text-amber-600'  : 'text-red-500';
  const attnBar   = session.avgAttention >= 80 ? 'bg-green-400'    : session.avgAttention >= 65 ? 'bg-amber-400'    : 'bg-red-400';

  return (
    <div className={`bg-white rounded-xl border overflow-hidden transition-all ${session.approvalStatus === 'pending' ? 'border-amber-200' : 'border-slate-100'}`}>
      <button className="w-full text-left px-5 py-4" onClick={() => setExpanded(v => !v)}>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#54C3EF] flex flex-col items-center justify-center text-white">
            <span className="text-xs text-white/80 leading-none">{session.date.slice(4, 7)}</span>
            <span className="text-lg font-bold leading-none mt-0.5">{session.date.slice(8, 10)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">{session.class}</span>
              <span className="text-xs text-slate-400">{session.dayLabel}</span>
              <ApprovalBadge status={session.approvalStatus} />
            </div>
            <h3 className="font-semibold text-slate-800 truncate">{session.topic}</h3>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={11} />{session.duration}</span>
              <span className="flex items-center gap-1 text-xs text-slate-400"><Users size={11} />{session.studentsPresent}/{session.studentsTotal}</span>
              {session.alertsTriggered > 0
                ? <span className="flex items-center gap-1 text-xs text-amber-500"><AlertCircle size={11} />{session.alertsTriggered} alerts</span>
                : <span className="flex items-center gap-1 text-xs text-green-500"><CheckCircle size={11} />No alerts</span>}
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end gap-1.5 flex-shrink-0">
            <div className="flex items-center gap-4">
              <div className="text-right"><p className="text-xs text-slate-400">Attention</p><p className={`font-bold ${attnColor}`}>{session.avgAttention}%</p></div>
              <div className="text-right"><p className="text-xs text-slate-400">Engagement</p><p className="font-bold text-[#54C3EF]">{session.avgEngagement}%</p></div>
            </div>
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${attnBar}`} style={{ width: `${session.avgAttention}%` }} />
            </div>
          </div>
          <div className="flex-shrink-0 text-slate-400">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 px-5 pb-5">
          <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
            {[
              { label: 'Avg Attention',  value: `${session.avgAttention}%`  },
              { label: 'Avg Engagement', value: `${session.avgEngagement}%` },
              { label: 'Talk Ratio',     value: `${session.talkRatio}%`     },
              { label: 'Env Score',      value: `${session.envScore}/100`   },
              ...(session.dropMin ? [{ label: 'Attn Drop', value: `Min ${session.dropMin}` }] : []),
            ].map(m => (
              <div key={m.label} className="flex-1 min-w-0 bg-slate-50 rounded-lg border border-slate-100 px-3 py-2.5">
                <p className="text-xs text-slate-400">{m.label}</p>
                <p className="font-bold text-slate-800 mt-0.5">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
            <div className="lg:col-span-2 bg-slate-50 rounded-xl border border-slate-100 p-4">
              <p className="text-xs font-semibold text-slate-600 mb-3">Engagement & Attention Curve</p>
              <ResponsiveContainer width="100%" height={110}>
                <AreaChart data={session.engagementCurve} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`eG-lh-${session.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#54C3EF" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#54C3EF" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id={`aG-lh-${session.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#94a3b8" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={(value, name) => [`${value}%`, name ?? '']} />
                  <Area type="monotone" dataKey="e" stroke="#54C3EF" strokeWidth={2} fill={`url(#eG-lh-${session.id})`} dot={false} name="Engagement" />
                  <Area type="monotone" dataKey="a" stroke="#94a3b8" strokeWidth={2} fill={`url(#aG-lh-${session.id})`} dot={false} name="Attention" />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#54C3EF]" /><span className="text-xs text-slate-400">Engagement</span></div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300" /><span className="text-xs text-slate-400">Attention</span></div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4">
              <p className="text-xs font-semibold text-slate-600 mb-3">Top Performers</p>
              <div className="space-y-2.5">
                {session.topStudents.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-2.5">
                    <span className="text-xs text-slate-400 w-4">#{i + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0">{s.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">{s.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#54C3EF] rounded-full" style={{ width: `${s.score}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-[#54C3EF]">{s.score}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {session.flaggedStudents.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <p className="text-xs font-semibold text-amber-600 mb-1.5">Needed Support</p>
                  {session.flaggedStudents.map(name => <p key={name} className="text-xs text-slate-400">· {name}</p>)}
                </div>
              )}
            </div>
          </div>

          <InlineSummaryPanel session={session} />

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">{session.date} · {session.class}</p>
            <button className="flex items-center gap-1.5 text-xs text-[#54C3EF] font-medium hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors border border-slate-100">
              <Download size={12} /> Export
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Trend Panel ───────────────────────────────────────────────────────────

function TrendPanel() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="font-semibold text-slate-800">Performance Trend</h2>
          <p className="text-xs text-slate-400 mt-0.5">Engagement & attention across recent sessions</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#54C3EF]" /><span className="text-xs text-slate-400">Engagement</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300" /><span className="text-xs text-slate-400">Attention</span></div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={(v: any) => `${v}%`} />
          <Bar dataKey="engagement" fill="#54C3EF" radius={[3, 3, 0, 0]} name="Engagement" />
          <Bar dataKey="attention"  fill="#cbd5e1" radius={[3, 3, 0, 0]} name="Attention" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export function LessonHistoryContent() {
  const [search, setSearch]             = useState('');
  const [filterClass, setFilterClass]   = useState('All');
  const [filterStatus, setFilterStatus] = useState<'All' | ApprovalStatus>('All');

  const classList     = ['All', ...Array.from(new Set(sessions.map(s => s.class)))];
  const pendingCount  = sessions.filter(s => s.approvalStatus === 'pending').length;
  const avgAttention  = Math.round(sessions.reduce((a, s) => a + s.avgAttention,  0) / sessions.length);
  const avgEngagement = Math.round(sessions.reduce((a, s) => a + s.avgEngagement, 0) / sessions.length);
  const approvedCount = sessions.filter(s => s.approvalStatus === 'approved').length;

  const filtered = sessions.filter(s => {
    const matchSearch = s.topic.toLowerCase().includes(search.toLowerCase()) || s.class.toLowerCase().includes(search.toLowerCase());
    const matchClass  = filterClass  === 'All' || s.class          === filterClass;
    const matchStatus = filterStatus === 'All' || s.approvalStatus === filterStatus;
    return matchSearch && matchClass && matchStatus;
  });

  return (
    <div className="p-6 max-w-screen-xl mx-auto space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Lesson History</h1>
          <p className="text-slate-400 text-sm mt-1">Review past sessions · approve AI summaries · track performance</p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2.5">
            <AlertCircle size={14} className="text-amber-500 flex-shrink-0" />
            <p className="text-sm font-medium text-amber-700">{pendingCount} summar{pendingCount === 1 ? 'y' : 'ies'} awaiting approval</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: BookOpen,    label: 'Total Sessions',     value: `${sessions.length}`,           sub: 'Last 7 days'   },
          { icon: Brain,       label: 'Avg Attention',      value: `${avgAttention}%`,             sub: 'All sessions'  },
          { icon: BarChart2,   label: 'Avg Engagement',     value: `${avgEngagement}%`,            sub: 'All sessions'  },
          { icon: ShieldCheck, label: 'Summaries Approved', value: `${approvedCount}/${sessions.length}`, sub: `${pendingCount} pending` },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-xl p-4 border border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
              <item.icon size={17} className="text-slate-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="font-bold text-slate-800 text-lg leading-tight">{item.value}</p>
              <p className="text-xs text-slate-400">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <TrendPanel />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by topic or class…"
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30 focus:border-[#54C3EF] transition-all" />
        </div>
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1.5">
          {classList.map(cls => (
            <button key={cls} onClick={() => setFilterClass(cls)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${filterClass === cls ? 'bg-[#54C3EF] text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
              {cls}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1.5">
          {(['All', 'pending', 'approved', 'rejected'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium capitalize transition-all ${filterStatus === s ? 'bg-[#54C3EF] text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
              {s === 'pending' ? 'Pending' : s === 'rejected' ? 'Revision' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center">
          <Eye size={28} className="text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No sessions match your filters</p>
          <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(session => <SessionCard key={session.id} session={session} />)}
        </div>
      )}

      <div className="h-2" />
    </div>
  );
}
