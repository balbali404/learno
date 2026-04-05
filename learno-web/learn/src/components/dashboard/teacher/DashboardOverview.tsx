'use client';

import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import {
  Brain, Users, AlertTriangle, Clock, Wind, RefreshCw,
  TrendingUp, TrendingDown, Minus, Lightbulb, Zap,
  CheckCircle, AlertCircle, ChevronRight, Activity,
  Thermometer, Volume2, CloudFog, Sun, Pencil, X,
  RotateCcw, Sparkles, ShieldCheck, Send,
} from 'lucide-react';

// ─── Data ─────────────────────────────────────────────────────────────────────

const engagementData = [
  { time: '0m',  engagement: 72, attention: 68 },
  { time: '5m',  engagement: 80, attention: 75 },
  { time: '10m', engagement: 85, attention: 82 },
  { time: '15m', engagement: 78, attention: 74 },
  { time: '20m', engagement: 70, attention: 65 },
  { time: '25m', engagement: 62, attention: 58 },
  { time: '30m', engagement: 74, attention: 70 },
  { time: '35m', engagement: 82, attention: 79 },
  { time: '40m', engagement: 88, attention: 85 },
  { time: '45m', engagement: 84, attention: 80 },
];

const attentionData = [
  { name: 'Focused',    value: 55, color: '#54C3EF' },
  { name: 'Neutral',    value: 30, color: '#cbd5e1' },
  { name: 'Distracted', value: 15, color: '#f59e0b' },
];

const students = [
  { id: 1, name: 'Lena Martins',  attention: 92, participation: 'High',   status: 'Focused',         avatar: 'LM' },
  { id: 2, name: 'Omar Khalid',   attention: 85, participation: 'Medium', status: 'Focused',         avatar: 'OK' },
  { id: 3, name: 'Sofia Chen',    attention: 47, participation: 'Low',    status: 'Needs Attention', avatar: 'SC' },
  { id: 4, name: 'Javier Ruiz',   attention: 71, participation: 'Medium', status: 'Neutral',         avatar: 'JR' },
  { id: 5, name: 'Amina Diallo',  attention: 38, participation: 'Low',    status: 'Needs Attention', avatar: 'AD' },
  { id: 6, name: 'Lucas Weber',   attention: 88, participation: 'High',   status: 'Focused',         avatar: 'LW' },
  { id: 7, name: 'Priya Nair',    attention: 63, participation: 'Medium', status: 'Neutral',         avatar: 'PN' },
  { id: 8, name: 'Ethan Brooks',  attention: 29, participation: 'Low',    status: 'Needs Attention', avatar: 'EB' },
];

const alerts = [
  { id: 1, type: 'warning', message: 'Low attention detected in back row',       time: '2 min ago' },
  { id: 2, type: 'info',    message: 'Noise level rising above optimal range',   time: '5 min ago' },
  { id: 3, type: 'urgent',  message: '3 students inactive for more than 4 min',  time: '8 min ago' },
];

const suggestions = [
  { id: 1, text: 'Try a short 2-minute movement break',          icon: '🧘' },
  { id: 2, text: 'Ask an open question to re-engage the class',  icon: '💬' },
  { id: 3, text: 'Switch to an interactive activity',            icon: '🎯' },
];

const AI_DRAFT_TEXT = `Today's session on Algebra Fundamentals showed strong overall performance. The class opened with high energy — engagement peaked at 85% during the worked examples phase (minutes 10–15). A noticeable attention dip occurred around minute 25, coinciding with the independent practice segment. Re-engagement was achieved after a brief Q&A exchange.

3 students — Sofia Chen, Amina Diallo, and Ethan Brooks — showed consistently low focus scores and may benefit from additional support or differentiated tasks next session.

The classroom environment remained within optimal parameters for most of the session. Noise briefly reached a moderate level (62 dB) around minute 20, which correlated with the observed engagement drop.

Overall lesson quality: Good. Recommended next step: open the next session with an interactive warm-up to maintain momentum from the start.`;

const envTimelineData = [
  { time: '0m',  noise: 35, co2: 42, light: 88 },
  { time: '5m',  noise: 42, co2: 43, light: 87 },
  { time: '10m', noise: 48, co2: 44, light: 85 },
  { time: '15m', noise: 55, co2: 46, light: 86 },
  { time: '20m', noise: 60, co2: 47, light: 84 },
  { time: '25m', noise: 52, co2: 45, light: 87 },
  { time: '30m', noise: 44, co2: 44, light: 88 },
  { time: '35m', noise: 38, co2: 43, light: 89 },
  { time: '40m', noise: 41, co2: 43, light: 88 },
  { time: '45m', noise: 39, co2: 43, light: 90 },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type EnvLevel = 'good' | 'moderate' | 'poor';
type ApprovalState = 'pending' | 'approved' | 'rejected';

const envCfg: Record<EnvLevel, { label: string; bar: string; text: string }> = {
  good:     { label: 'Good',     bar: 'bg-green-400',  text: 'text-green-700'  },
  moderate: { label: 'Moderate', bar: 'bg-amber-400',  text: 'text-amber-700'  },
  poor:     { label: 'Poor',     bar: 'bg-red-400',    text: 'text-red-700'    },
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, trend, trendLabel }: {
  icon: React.ElementType; label: string; value: string;
  trend?: 'up' | 'down' | 'neutral'; trendLabel?: string;
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-amber-500' : 'text-slate-400';
  return (
    <div className="bg-white rounded-xl p-4 border border-slate-100 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
          <Icon size={18} className="text-slate-500" />
        </div>
        {trend && trendLabel && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendColor}`}>
            <TrendIcon size={12} />
            <span>{trendLabel}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-xl font-bold text-slate-800 leading-none">{value}</p>
        <p className="text-slate-400 text-xs mt-1">{label}</p>
      </div>
    </div>
  );
}

// ─── Alert Card ───────────────────────────────────────────────────────────────

function AlertCard({ alert }: { alert: typeof alerts[0] }) {
  const dot = alert.type === 'urgent' ? 'bg-red-400' : alert.type === 'warning' ? 'bg-amber-400' : 'bg-[#54C3EF]';
  const text = alert.type === 'urgent' ? 'text-red-700' : alert.type === 'warning' ? 'text-amber-700' : 'text-slate-600';
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className={`w-1.5 h-1.5 rounded-full ${dot} mt-1.5 flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${text}`}>{alert.message}</p>
        <p className="text-xs text-slate-400 mt-0.5">{alert.time}</p>
      </div>
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === 'Focused'         ? 'bg-green-50 text-green-700' :
    status === 'Needs Attention' ? 'bg-amber-50 text-amber-700' :
    'bg-slate-100 text-slate-500';
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{status}</span>
  );
}

// ─── Chart Tooltip ────────────────────────────────────────────────────────────

interface TooltipEntry {
  color?: string;
  name?: string;
  value?: string | number;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md p-2.5 text-xs">
      <p className="font-medium text-slate-500 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}%</p>
      ))}
    </div>
  );
}

// ─── Environment Metric Row ────────────────────────────────────────────────────

function EnvRow({ icon: Icon, label, value, unit, pct, level }: {
  icon: React.ElementType; label: string; value: string; unit: string;
  pct: number; level: EnvLevel;
}) {
  const cfg = envCfg[level];
  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-slate-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-slate-600">{label}</span>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-slate-800">
              {value}<span className="text-xs text-slate-400 font-normal ml-0.5">{unit}</span>
            </span>
            <span className={`text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
          </div>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${cfg.bar} transition-all`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Environment Score Card ────────────────────────────────────────────────────

function EnvironmentScore() {
  const score = 76;
  const circumference = 2 * Math.PI * 38;
  const filled = (score / 100) * circumference * 0.75;

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">Classroom Health</h3>
          <p className="text-xs text-slate-400 mt-0.5">Live sensor data</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
          Live
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative flex-shrink-0">
          <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: 'rotate(135deg)' }}>
            <circle cx="48" cy="48" r="38" fill="none" stroke="#f1f5f9" strokeWidth="8"
              strokeDasharray={`${circumference * 0.75} ${circumference}`} strokeLinecap="round" />
            <circle cx="48" cy="48" r="38" fill="none" stroke="#54C3EF" strokeWidth="8"
              strokeDasharray={`${filled} ${circumference}`} strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 0.8s ease' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: 8 }}>
            <span className="text-2xl font-bold text-slate-800 leading-none">{score}</span>
            <span className="text-xs text-slate-400">/100</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5">
          {[
            { label: 'Noise',  pct: 55, level: 'moderate' as EnvLevel },
            { label: 'CO₂',   pct: 44, level: 'good'     as EnvLevel },
            { label: 'Light',  pct: 88, level: 'good'     as EnvLevel },
            { label: 'Temp',   pct: 70, level: 'good'     as EnvLevel },
          ].map(m => (
            <div key={m.label} className="flex items-center gap-2">
              <span className="text-xs text-slate-400 w-9 flex-shrink-0">{m.label}</span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${envCfg[m.level].bar}`} style={{ width: `${m.pct}%` }} />
              </div>
              <span className="text-xs text-slate-500 w-8 text-right">{m.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
        Overall optimal · Noise slightly elevated — consider closing the door.
      </div>
    </div>
  );
}

// ─── AI Summary Approval ──────────────────────────────────────────────────────

const AI_POINTS = [
  { label: 'Peak Engagement', value: '85%'    },
  { label: 'Attention Drop',  value: 'Min 25' },
  { label: 'Session Length',  value: '45 min' },
  { label: 'Flagged Students',value: '3'      },
  { label: 'Talk Ratio',      value: '70%'    },
  { label: 'Env Quality',     value: 'Good'   },
];

function AISummaryApproval() {
  const [state, setState]     = useState<ApprovalState>('pending');
  const [editing, setEditing] = useState(false);
  const [text, setText]       = useState(AI_DRAFT_TEXT);
  const [draft, setDraft]     = useState(AI_DRAFT_TEXT);

  const handleApprove = () => { if (editing) { setText(draft); setEditing(false); } setState('approved'); };
  const handleReject  = () => { setEditing(false); setState('rejected'); };
  const handleReset   = () => { setState('pending'); setText(AI_DRAFT_TEXT); setDraft(AI_DRAFT_TEXT); setEditing(false); };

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
    state === 'rejected' ? '✕ Revision Requested'   :
    '⏳ Awaiting Approval';

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className={`px-5 py-4 border-b ${headerBg} flex items-start justify-between gap-4`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
            {state === 'approved' ? <ShieldCheck size={18} className="text-green-600" />
              : state === 'rejected' ? <RotateCcw size={18} className="text-slate-400" />
              : <Sparkles size={18} className="text-[#54C3EF]" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-800">AI Lesson Summary</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusBadge}`}>{statusLabel}</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {state === 'approved' ? 'Published to student report'
                : state === 'rejected' ? 'Not published — revision requested'
                : 'Learno AI · Math 4A · Mar 26, 2026 · Draft only'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {state === 'pending' && !editing && (
            <button onClick={() => { setDraft(text); setEditing(true); }}
              className="flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-all">
              <Pencil size={11} /> Edit
            </button>
          )}
          {state !== 'pending' && (
            <button onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-lg transition-all">
              <RotateCcw size={11} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-2 mb-4">
          {AI_POINTS.map(p => (
            <div key={p.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 text-xs text-slate-600">
              <span className="text-slate-400">{p.label}:</span>
              <span className="font-semibold text-slate-700">{p.value}</span>
            </div>
          ))}
        </div>

        {state === 'pending' && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4">
            <AlertCircle size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700 leading-relaxed">
              <span className="font-semibold">Review required.</span>{' '}This draft won&apos;t be visible to students until you approve it.
            </p>
          </div>
        )}
        {state === 'approved' && (
          <div className="flex items-start gap-2 bg-green-50 border border-green-100 rounded-lg p-3 mb-4">
            <CheckCircle size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-green-700"><span className="font-semibold">Published.</span> Visible in student/guardian report for Math 4A.</p>
          </div>
        )}
        {state === 'rejected' && (
          <div className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
            <X size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-600"><span className="font-semibold">Not published.</span> Learno AI will generate a revised summary for your next review.</p>
          </div>
        )}

        <div className="relative">
          {editing ? (
            <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={8}
              className="w-full text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30 focus:border-[#54C3EF] transition-all" />
          ) : (
            <div className={`rounded-lg p-4 border text-sm text-slate-700 leading-relaxed whitespace-pre-line ${
              state === 'approved' ? 'bg-green-50/40 border-green-100' :
              state === 'rejected' ? 'bg-slate-50 border-slate-100 opacity-60' :
              'bg-slate-50 border-slate-100'
            }`}>{text}</div>
          )}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#54C3EF] text-white text-xs px-2 py-0.5 rounded-full">
            <Sparkles size={9} /> AI
          </div>
        </div>

        {state === 'pending' && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
            {editing && (
              <button onClick={() => { setEditing(false); setDraft(text); }}
                className="flex items-center gap-1.5 text-sm text-slate-500 px-4 py-2 rounded-lg border border-slate-200 hover:border-slate-300 transition-all">
                <X size={13} /> Cancel
              </button>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={handleReject}
                className="flex items-center gap-1.5 text-sm text-slate-600 bg-white border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-lg transition-all">
                <RotateCcw size={13} /> Request Revision
              </button>
              <button onClick={handleApprove}
                className="flex items-center gap-2 text-sm text-white font-medium bg-[#54C3EF] hover:bg-[#38b6e8] px-5 py-2 rounded-lg transition-all">
                <Send size={13} />
                {editing ? 'Save & Approve' : 'Approve & Publish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────

export function DashboardOverview() {
  const [refreshing, setRefreshing] = useState(false);
  const needsAttention = students.filter(s => s.status === 'Needs Attention');

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">

      {/* Welcome Banner */}
      <div className="bg-[#54C3EF] rounded-xl px-6 py-5 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-full opacity-10">
          <div className="absolute top-4 right-6 w-28 h-28 rounded-full bg-white" />
          <div className="absolute bottom-2 right-0 w-16 h-16 rounded-full bg-white" />
        </div>
        <div className="relative">
          <p className="text-white/70 text-sm">Good morning,</p>
          <h1 className="text-xl font-bold mt-0.5">Welcome back, Ahmed 👋</h1>
          <p className="text-white/80 text-sm mt-1">
            Friday, April 3 · Class in session · 1 summary awaiting approval
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard icon={Brain}         label="Attention Score"  value="78%"     trend="up"      trendLabel="+4%" />
        <StatCard icon={Users}         label="Active Students"  value="24 / 28" trend="neutral" trendLabel="Stable" />
        <StatCard icon={AlertTriangle} label="Alerts Today"     value="3"       trend="down"    trendLabel="-2" />
        <StatCard icon={Clock}         label="Avg Engagement"   value="32 min"  trend="up"      trendLabel="+5m" />
        <StatCard icon={Wind}          label="Environment"      value="Good"    trend="up"      trendLabel="Optimal" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-800">Engagement Trend</h2>
              <p className="text-slate-400 text-xs mt-0.5">Live session · engagement & attention</p>
            </div>
            <button
              onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1200); }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
            >
              <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#54C3EF]" /><span className="text-xs text-slate-400">Engagement</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300" /><span className="text-xs text-slate-400">Attention</span></div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={engagementData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="ov-engGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#54C3EF" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#54C3EF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ov-attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#94a3b8" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="engagement" stroke="#54C3EF" strokeWidth={2} fill="url(#ov-engGrad)" dot={false} name="Engagement" />
              <Area type="monotone" dataKey="attention"  stroke="#94a3b8" strokeWidth={2} fill="url(#ov-attGrad)"  dot={false} name="Attention" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <h2 className="font-semibold text-slate-800">Attention Split</h2>
          <p className="text-slate-400 text-xs mt-0.5 mb-4">Current session snapshot</p>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={attentionData} cx="50%" cy="50%" innerRadius={48} outerRadius={68} paddingAngle={3} dataKey="value">
                {attentionData.map((e, i) => <Cell key={`cell-${i}`} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {attentionData.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-500">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-700">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Classroom Environment ──────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Activity size={16} className="text-slate-400" />
          <h2 className="font-semibold text-slate-800">Classroom Environment</h2>
          <span className="text-xs text-slate-400 ml-1">Live sensors</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <EnvironmentScore />

          <div className="bg-white rounded-xl border border-slate-100 px-5 py-4">
            <p className="text-sm font-semibold text-slate-700 mb-1">Sensor Readings</p>
            <p className="text-xs text-slate-400 mb-3">Thresholds: Noise &lt;55dB · CO₂ &lt;600ppm · Light 70–95% · Temp 20–24°C</p>
            <EnvRow icon={Volume2}     label="Noise"       value="47"  unit="dB"  pct={52} level="moderate" />
            <EnvRow icon={CloudFog}    label="CO₂"         value="440" unit="ppm" pct={44} level="good"     />
            <EnvRow icon={Sun}         label="Light"       value="88"  unit="%"   pct={88} level="good"     />
            <EnvRow icon={Thermometer} label="Temperature" value="22"  unit="°C"  pct={65} level="good"     />
          </div>
        </div>

        <div className="mt-4 bg-white rounded-xl border border-slate-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-700">Environment Timeline</p>
            <div className="flex items-center gap-4">
              {[{ color: '#54C3EF', label: 'Noise (dB)' }, { color: '#22c55e', label: 'CO₂ (×10 ppm)' }, { color: '#f59e0b', label: 'Light (%)' }].map(i => (
                <div key={i.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: i.color }} />
                  <span className="text-xs text-slate-400">{i.label}</span>
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={110}>
            <LineChart data={envTimelineData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="noise" stroke="#54C3EF" strokeWidth={1.5} dot={false} name="Noise (dB)" />
              <Line type="monotone" dataKey="co2"   stroke="#22c55e" strokeWidth={1.5} dot={false} name="CO₂ (×10 ppm)" />
              <Line type="monotone" dataKey="light" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Light (%)" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
            <AlertCircle size={12} className="flex-shrink-0" />
            Noise peaked at minute 20 — correlates with the engagement dip.
          </div>
        </div>
      </div>

      {/* ── Alerts · Students · Suggestions ───────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-800">Live Alerts</h2>
              <p className="text-slate-400 text-xs mt-0.5">Real-time signals</p>
            </div>
            <span className="bg-amber-50 text-amber-600 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-100">3 new</span>
          </div>
          <div>{alerts.map(a => <AlertCard key={a.id} alert={a} />)}</div>
          <button className="mt-3 w-full text-xs text-[#54C3EF] font-medium py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-1">
            View all <ChevronRight size={12} />
          </button>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <h2 className="font-semibold text-slate-800 mb-1">Needs Support</h2>
          <p className="text-slate-400 text-xs mb-4">Students with low attention</p>
          <div className="space-y-3">
            {needsAttention.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold flex-shrink-0">
                  {s.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{s.name}</p>
                  <p className="text-xs text-amber-600">Attention: {s.attention}%</p>
                </div>
                <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-100 font-medium">Low</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-4 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
            Attention typically drops after 20 min of continuous lecture.
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={15} className="text-[#54C3EF]" />
            <div>
              <h2 className="font-semibold text-slate-800">Suggestions</h2>
              <p className="text-slate-400 text-xs">AI-powered guidance</p>
            </div>
          </div>
          <div className="space-y-2">
            {suggestions.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all cursor-pointer group">
                <span className="text-lg leading-none flex-shrink-0">{s.icon}</span>
                <p className="text-sm text-slate-600 flex-1 leading-snug">{s.text}</p>
                <ChevronRight size={13} className="text-slate-300 group-hover:text-slate-400 flex-shrink-0" />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
            <Lightbulb size={13} className="text-[#54C3EF] flex-shrink-0" />
            <p className="text-xs text-slate-500">Higher engagement during interactive activities.</p>
          </div>
        </div>
      </div>

      {/* ── Class Overview ─────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">Class Overview</h2>
            <p className="text-slate-400 text-xs mt-0.5">Math 4A · Session in progress</p>
          </div>
          <button className="text-xs text-[#54C3EF] font-medium px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1">
            View all <ChevronRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['Student', 'Attention', 'Participation', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0">
                        {s.avatar}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${s.attention >= 75 ? 'bg-green-400' : s.attention >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                          style={{ width: `${s.attention}%` }} />
                      </div>
                      <span className={`text-sm font-semibold ${s.attention >= 75 ? 'text-green-600' : s.attention >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                        {s.attention}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-sm ${s.participation === 'High' ? 'text-green-600' : s.participation === 'Medium' ? 'text-slate-500' : 'text-amber-600'}`}>
                      {s.participation}
                    </span>
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── AI Summary ────────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={15} className="text-[#54C3EF]" />
          <h2 className="font-semibold text-slate-800">AI Lesson Summary</h2>
        </div>
        <AISummaryApproval />
      </div>

      <div className="h-2" />
    </div>
  );
}
