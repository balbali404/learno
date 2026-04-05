'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

const weeklyData = [
  { day: 'Mon', engagement: 75, attention: 70, participation: 68 },
  { day: 'Tue', engagement: 82, attention: 78, participation: 74 },
  { day: 'Wed', engagement: 70, attention: 65, participation: 62 },
  { day: 'Thu', engagement: 85, attention: 82, participation: 80 },
  { day: 'Fri', engagement: 78, attention: 74, participation: 71 },
];

const radarData = [
  { subject: 'Attention',      A: 78 },
  { subject: 'Engagement',     A: 82 },
  { subject: 'Participation',  A: 71 },
  { subject: 'Comprehension',  A: 75 },
  { subject: 'Focus Duration', A: 68 },
  { subject: 'Interaction',    A: 85 },
];

const sessionHistory = [
  { date: 'Mar 26', class: 'Math 4A', duration: '45 min', avgAttn: 78, engagement: 82 },
  { date: 'Mar 25', class: 'Math 3B', duration: '50 min', avgAttn: 85, engagement: 88 },
  { date: 'Mar 24', class: 'Math 5C', duration: '45 min', avgAttn: 71, engagement: 74 },
  { date: 'Mar 22', class: 'Math 2A', duration: '40 min', avgAttn: 88, engagement: 90 },
  { date: 'Mar 21', class: 'Math 4A', duration: '45 min', avgAttn: 74, engagement: 77 },
];

interface TooltipEntry {
  color?: string;
  name?: string;
  value?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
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

const CHART_COLORS = ['#54C3EF', '#94a3b8', '#cbd5e1'];

export function SessionAnalyticsContent() {
  return (
    <div className="p-6 max-w-screen-xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Session Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Teaching session performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Avg Attention',       value: '78%',  change: '+4%',     positive: true  },
          { label: 'Avg Engagement',      value: '82%',  change: '+6%',     positive: true  },
          { label: 'Sessions This Week',  value: '5',    change: 'On track', positive: true },
          { label: 'Talk Ratio',          value: '70%',  change: '-5%',     positive: false },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-xl p-4 border border-slate-100">
            <p className="text-slate-400 text-xs">{item.label}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{item.value}</p>
            <p className={`text-xs font-medium mt-1 ${item.positive ? 'text-green-500' : 'text-amber-500'}`}>{item.change} vs last week</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-xl p-5 border border-slate-100">
          <h2 className="font-semibold text-slate-800 mb-1">Weekly Performance</h2>
          <p className="text-slate-400 text-xs mb-4">Engagement, attention & participation by day</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="engagement"    fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Engagement"    />
              <Bar dataKey="attention"     fill={CHART_COLORS[1]} radius={[4, 4, 0, 0]} name="Attention"     />
              <Bar dataKey="participation" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} name="Participation" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3">
            {[{ color: CHART_COLORS[0], label: 'Engagement' }, { color: CHART_COLORS[1], label: 'Attention' }, { color: CHART_COLORS[2], label: 'Participation' }].map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-400">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <h2 className="font-semibold text-slate-800 mb-1">Teaching Profile</h2>
          <p className="text-slate-400 text-xs mb-2">Multi-dimension performance</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="A" stroke="#54C3EF" fill="#54C3EF" fillOpacity={0.12} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Recent Sessions</h2>
          <p className="text-slate-400 text-xs mt-0.5">History with key metrics</p>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Date', 'Class', 'Duration', 'Avg Attention', 'Engagement', 'Status'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sessionHistory.map(session => (
              <tr key={`${session.date}-${session.class}`} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-5 py-3.5 text-sm text-slate-600 font-medium">{session.date}</td>
                <td className="px-5 py-3.5"><span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-lg">{session.class}</span></td>
                <td className="px-5 py-3.5 text-sm text-slate-400">{session.duration}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${session.avgAttn >= 75 ? 'bg-green-400' : 'bg-amber-400'}`} style={{ width: `${session.avgAttn}%` }} />
                    </div>
                    <span className={`text-sm font-semibold ${session.avgAttn >= 75 ? 'text-green-600' : 'text-amber-600'}`}>{session.avgAttn}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#54C3EF] rounded-full" style={{ width: `${session.engagement}%` }} />
                    </div>
                    <span className="text-sm font-semibold text-[#54C3EF]">{session.engagement}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5"><span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium border border-green-100">Completed</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
