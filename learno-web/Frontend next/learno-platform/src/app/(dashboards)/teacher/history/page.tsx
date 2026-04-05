"use client";

import React, { useState } from "react";
import { 
  History, 
  Calendar, 
  Clock, 
  Users, 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Search,
  Filter,
  FileText,
  Star,
  Award,
  Target,
  Eye,
  Download,
  ShieldCheck,
  RotateCcw,
  Sparkles
} from "lucide-react";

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
];

const trendData = sessions.slice().reverse().map(s => ({
  label: s.date.slice(4, 10), engagement: s.avgEngagement, attention: s.avgAttention,
}));

// ─── Approval Badge ────────────────────────────────────────────────────────

function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const cfg = {
    approved: { label: 'Validated',          cls: 'bg-green-50 text-green-700 border-green-100'   },
    pending:  { label: 'Review Required',    cls: 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse' },
    rejected: { label: 'Revision Draft', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
  }[status];
  return (
    <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ─── Inline Summary ────────────────────────────────────────────────────────

function InlineSummaryPanel({ session }: { session: Session }) {
  const [status, setStatus] = useState<ApprovalStatus>(session.approvalStatus);
  const [editing, setEditing] = useState(false);
  const [text, setText]     = useState(session.aiSummary);
  const [draft, setDraft]   = useState(session.aiSummary);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mt-6 shadow-sm">
      <div className={`px-6 py-5 flex items-center justify-between gap-4 border-b border-slate-100 ${status === 'approved' ? 'bg-green-50/30' : 'bg-slate-50/50'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm">
            {status === 'approved' ? <ShieldCheck size={18} className="text-green-600" />
              : status === 'rejected' ? <RotateCcw size={18} className="text-slate-400" />
              : <Sparkles size={18} className="text-[#54C3EF]" />}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-bold text-slate-800">Learno AI Intelligence Summary</span>
              <ApprovalBadge status={status} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              {status === 'approved' ? 'Published and synchronized with student portals'
                : status === 'rejected' ? 'Internal revision requested · unpublished'
                : 'Initial synthesis · awaiting manual validation'}
            </p>
          </div>
        </div>
        {status === 'pending' && !editing && (
          <button onClick={() => { setDraft(text); setEditing(true); }}
            className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-[#54C3EF] hover:text-[#54C3EF] px-4 py-2 rounded-xl transition-all shadow-sm">
            <Pencil size={12} /> Edit Draft
          </button>
        )}
      </div>
      <div className="p-6">
        {status === 'pending' && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4 mb-5 shadow-sm">
            <AlertCircle size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700 font-medium leading-relaxed">
              <span className="font-bold">Validation Required.</span> This lesson synthesis is generated from multi-modal sensor data. Review for accuracy before publishing.
            </p>
          </div>
        )}
        {editing ? (
          <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={6}
            className="w-full text-sm font-medium text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-2xl p-5 resize-none focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all shadow-inner" />
        ) : (
          <div className={`text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-line rounded-2xl p-5 border shadow-sm transition-all duration-500 ${
            status === 'approved' ? 'bg-green-50/10 border-green-100' :
            status === 'rejected' ? 'bg-slate-50 border-slate-100 opacity-60' :
            'bg-slate-50 border-slate-100'
          }`}>{text}</div>
        )}
        {status === 'pending' && (
          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
            {editing && (
              <button onClick={() => { setEditing(false); setDraft(text); }}
                className="flex items-center gap-2 text-xs font-bold text-slate-500 border border-slate-200 px-5 py-2.5 rounded-xl transition-all hover:bg-slate-50">
                <X size={14} /> Cancel
              </button>
            )}
            <div className="flex gap-3 ml-auto">
              <button onClick={() => setStatus('rejected')}
                className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 px-5 py-2.5 rounded-xl transition-all shadow-sm">
                <RotateCcw size={14} /> Request Regeneration
              </button>
              <button onClick={() => { if (editing) { setText(draft); setEditing(false); } setStatus('approved'); }}
                className="flex items-center gap-2 text-xs font-bold text-white bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-[#54C3EF]/20 active:scale-95">
                <Send size={14} /> {editing ? 'Save & Synchronize' : 'Validate & Publish'}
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

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300 group ${
        expanded ? 'border-[#54C3EF]/30 shadow-xl shadow-[#54C3EF]/5' : 
        session.approvalStatus === 'pending' ? 'border-amber-200 bg-amber-50/5' : 'border-slate-100 shadow-sm'
    }`}>
      <button className="w-full text-left px-6 py-5" onClick={() => setExpanded(v => !v)}>
        <div className="flex items-start gap-5">
          <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#54C3EF] to-[#2BB5E8] flex flex-col items-center justify-center text-white shadow-lg shadow-[#54C3EF]/20">
            <span className="text-[10px] font-black uppercase tracking-tighter text-white/80">{session.date.slice(4, 7)}</span>
            <span className="text-xl font-black leading-none mt-0.5">{session.date.slice(8, 10)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span className="text-[10px] font-black text-[#54C3EF] bg-[#54C3EF]/5 border border-[#54C3EF]/20 px-3 py-1 rounded-full uppercase tracking-widest">{session.class}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{session.dayLabel}</span>
              <ApprovalBadge status={session.approvalStatus} />
            </div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight group-hover:text-[#54C3EF] transition-colors">{session.topic}</h3>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider"><Clock size={13} className="text-[#54C3EF]" />{session.duration}</span>
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider"><Users size={13} className="text-[#54C3EF]" />{session.studentsPresent}/{session.studentsTotal} Students</span>
              {session.alertsTriggered > 0
                ? <span className="flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-wider"><AlertCircle size={13} />{session.alertsTriggered} Alerts</span>
                : <span className="flex items-center gap-1.5 text-xs font-bold text-green-500 uppercase tracking-wider"><CheckCircle size={13} />Clean Session</span>}
            </div>
          </div>
          <div className="hidden md:flex flex-col items-end gap-2 flex-shrink-0 ml-4">
             <div className="flex items-center gap-6">
                <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Attention</p>
                    <p className={`text-lg font-black leading-none ${attnColor}`}>{session.avgAttention}%</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Engagement</p>
                    <p className="text-lg font-black leading-none text-[#54C3EF]">{session.avgEngagement}%</p>
                </div>
             </div>
             <div className="w-32 h-1.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] rounded-full transition-all duration-1000" style={{ width: `${session.avgAttention}%` }} />
             </div>
          </div>
          <div className="flex-shrink-0 text-slate-300 group-hover:text-[#54C3EF] transition-colors self-center">
            {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-50 px-8 pb-8 bg-slate-50/20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {[
              { label: 'Attention Index',  value: `${session.avgAttention}%`,  icon: Target },
              { label: 'Engagement Flow', value: `${session.avgEngagement}%`, icon: Activity },
              { label: 'Teacher Talk Ratio',     value: `${session.talkRatio}%`, icon: Brain },
              { label: 'Environment Bio',      value: `${session.envScore}/100`, icon: ShieldCheck },
            ].map(m => (
              <div key={m.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                   <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100">
                      <m.icon size={14} className="text-[#54C3EF]" />
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
                </div>
                <p className="text-2xl font-black text-slate-800 tracking-tight">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight uppercase tracking-widest">Temporal Engagement Data</h4>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-[#54C3EF]" /><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Flow</span></div>
                    <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-slate-300" /><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Focus</span></div>
                  </div>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={session.engagementCurve} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`eG-lh-${session.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#54C3EF" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#54C3EF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="e" stroke="#54C3EF" strokeWidth={3} fill={`url(#eG-lh-${session.id})`} dot={false} />
                  <Area type="monotone" dataKey="a" stroke="#94a3b8" strokeWidth={2} fill="transparent" dot={false} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 tracking-tight uppercase tracking-widest mb-6">Top Participation</h4>
              <div className="space-y-4">
                {session.topStudents.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-300 w-4">0{i + 1}</span>
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 border border-slate-200">
                        {s.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">{s.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                          <div className="h-full bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] rounded-full" style={{ width: `${s.score}%` }} />
                        </div>
                        <span className="text-[10px] font-black text-[#54C3EF]">{s.score}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {session.flaggedStudents.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-50">
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <AlertCircle size={10} /> Active Interventions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {session.flaggedStudents.map(name => (
                        <span key={name} className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            {name}
                        </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <InlineSummaryPanel session={session} />

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-4">
               <button className="flex items-center gap-2 text-xs font-bold text-[#54C3EF] bg-[#54C3EF]/5 border border-[#54C3EF]/10 px-5 py-2.5 rounded-xl hover:bg-[#54C3EF]/10 transition-all">
                  <BarChart2 size={14} /> Full Analytics
               </button>
               <button className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white border border-slate-200 px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-all">
                  <Eye size={14} /> View Student List
               </button>
            </div>
            <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-[#54C3EF] transition-colors group">
              <Download size={14} className="group-hover:translate-y-0.5 transition-transform" /> PDF Export
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function TeacherHistoryPage() {
  const [search, setSearch]             = useState('');
  const [filterClass, setFilterClass]   = useState('All');
  const [filterStatus, setFilterStatus] = useState<'All' | ApprovalStatus>('All');

  const classList     = ['All', ...Array.from(new Set(sessions.map(s => s.class)))];
  const pendingCount  = sessions.filter(s => s.approvalStatus === 'pending').length;

  const filtered = sessions.filter(s => {
    const matchSearch = s.topic.toLowerCase().includes(search.toLowerCase()) || s.class.toLowerCase().includes(search.toLowerCase());
    const matchClass  = filterClass  === 'All' || s.class          === filterClass;
    const matchStatus = filterStatus === 'All' || s.approvalStatus === filterStatus;
    return matchSearch && matchClass && matchStatus;
  });

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Academic Timeline</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Review historical session intelligence and validate AI synthesis</p>
        </div>
        <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all text-sm flex items-center gap-2">
                <Download size={14} /> Full Archive Export
            </button>
        </div>
      </div>

      {/* Global Performance Trends Summary */}
      <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center gap-12">
          <div className="flex-1 min-w-0">
             <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-lg font-black text-slate-800 tracking-tight uppercase tracking-widest">Historical Performance Indices</h2>
                  <p className="text-xs font-bold text-slate-400 mt-1">Rolling average across recent teaching cycles</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#54C3EF]" /><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Engagement</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-slate-200" /><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attention</span></div>
                </div>
             </div>
             <ResponsiveContainer width="100%" height={180}>
                <BarChart data={trendData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[50, 100]} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(84, 195, 239, 0.03)' }} />
                  <Bar dataKey="engagement" fill="#54C3EF" radius={[6, 6, 0, 0]} barSize={24} />
                  <Bar dataKey="attention"  fill="#e2e8f0" radius={[6, 6, 0, 0]} barSize={24} />
                </BarChart>
             </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 lg:w-72">
             {[
               { icon: Brain, label: 'Validated Sessions', value: '14/20', sub: 'Last 30 days', color: '#54C3EF' },
               { icon: Target, label: 'Global Focus Avg', value: '81%', sub: '+2% Improvement', color: '#10b981' },
             ].map(stat => (
               <div key={stat.label} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 shadow-inner">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                        <stat.icon size={16} style={{ color: stat.color }} />
                     </div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{stat.label}</p>
                  </div>
                  <p className="text-3xl font-black text-slate-800 tracking-tight">{stat.value}</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 italic">{stat.sub}</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Controls Container */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative group flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search curricula, topics, or class DESIGNATORS…"
            className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-600 focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all" 
          />
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <div className="flex items-center gap-1.5 px-3 py-2 text-slate-400">
            <Filter size={14} />
            <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap">Context:</span>
          </div>
          {classList.map(cls => (
            <button 
              key={cls} 
              onClick={() => setFilterClass(cls)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterClass === cls 
                  ? 'bg-[#54C3EF] text-white shadow-md shadow-[#54C3EF]/20' 
                  : 'bg-white border border-slate-200 text-slate-500 hover:border-[#54C3EF]/30 hover:text-[#54C3EF]'
              }`}
            >
              {cls}
            </button>
          ))}
          <div className="w-px h-6 bg-slate-200 mx-2" />
          {(['All', 'pending', 'approved', 'rejected'] as const).map(s => (
            <button 
              key={s} 
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                filterStatus === s 
                  ? 'bg-slate-800 text-white shadow-md' 
                  : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {s === 'pending' ? 'Unvalidated' : s === 'rejected' ? 'Revision' : s === 'All' ? 'All Status' : s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 py-32 text-center">
          <div className="w-20 h-20 bg-white rounded-3xl border border-slate-100 flex items-center justify-center mx-auto mb-6 shadow-sm">
             <Eye size={32} className="text-slate-200" />
          </div>
          <p className="text-slate-500 font-black text-lg tracking-tight">Timeline sequence not found</p>
          <p className="text-slate-400 text-sm font-medium mt-1">Adjust filters to reveal historical teaching cycles</p>
          <button 
            onClick={() => { setSearch(''); setFilterClass('All'); setFilterStatus('All'); }}
            className="mt-8 text-[#54C3EF] font-black text-xs uppercase tracking-widest hover:underline"
          >
            Reset Sequence Filter
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map(session => <SessionCard key={session.id} session={session} />)}
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-8 border-t border-slate-100">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none">Sequence v4.2.0 · Session Intelligence Archive</p>
        <div className="flex items-center gap-3">
           <button className="px-6 py-3 bg-white border border-slate-200 text-slate-400 font-bold rounded-xl text-xs uppercase tracking-widest opacity-50 cursor-not-allowed shadow-sm">Previous Epoch</button>
           <button className="px-6 py-3 bg-white border border-slate-200 text-[#54C3EF] font-bold rounded-xl text-xs uppercase tracking-widest hover:border-[#54C3EF] transition-all shadow-sm">Next Epoch</button>
        </div>
      </div>
    </div>
  );
}
