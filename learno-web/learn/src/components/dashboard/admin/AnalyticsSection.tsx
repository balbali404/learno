'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from "recharts";
import { RefreshCw } from "lucide-react";
import { useId } from "react";

const engagementData = [
  { day: "Mon", engagement: 72, attention: 65 },
  { day: "Tue", engagement: 78, attention: 71 },
  { day: "Wed", engagement: 65, attention: 58 },
  { day: "Thu", engagement: 82, attention: 77 },
  { day: "Fri", engagement: 88, attention: 84 },
  { day: "Sat", engagement: 60, attention: 55 },
  { day: "Sun", engagement: 70, attention: 68 },
];

const environmentData = [
  { time: "8:00", noise: 45, co2: 420, light: 80 },
  { time: "9:00", noise: 60, co2: 480, light: 78 },
  { time: "10:00", noise: 55, co2: 510, light: 82 },
  { time: "11:00", noise: 70, co2: 560, light: 75 },
  { time: "12:00", noise: 75, co2: 590, light: 70 },
  { time: "13:00", noise: 50, co2: 480, light: 85 },
  { time: "14:00", noise: 65, co2: 530, light: 80 },
  { time: "15:00", noise: 58, co2: 505, light: 78 },
];

const attentionData = [
  { class: "Math A", score: 82 },
  { class: "Science B", score: 67 },
  { class: "English C", score: 91 },
  { class: "History A", score: 74 },
  { class: "Art B", score: 88 },
  { class: "PE C", score: 95 },
];

interface TooltipEntry {
  color?: string;
  name?: string;
  value?: string | number;
}

interface TooltipRenderProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: TooltipRenderProps) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="bg-white rounded-xl px-4 py-3"
        style={{ border: "1px solid #ECEEF4", boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}
      >
        <p className="text-slate-500 mb-2" style={{ fontSize: "11px", fontWeight: 600 }}>{label}</p>
        {payload.map((entry, idx: number) => (
          <div key={`${entry.name}-${idx}`} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span className="text-slate-500" style={{ fontSize: "12px" }}>{entry.name}: </span>
            <span className="text-slate-700" style={{ fontSize: "12px", fontWeight: 600 }}>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function AnalyticsSection() {
  const uid = useId().replace(/:/g, "");
  const engGradId = `engGrad-${uid}`;
  const attGradId = `attGrad-${uid}`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Engagement Trends */}
      <div className="xl:col-span-2 bg-white rounded-2xl p-6" style={{ border: "1px solid #ECEEF4" }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-slate-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
              Student Engagement Trends
            </h3>
            <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>Weekly engagement & attention scores</p>
          </div>
          <button
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer px-3 py-1.5 rounded-lg hover:bg-slate-50"
            style={{ fontSize: "12px" }}
          >
            <RefreshCw style={{ width: "13px", height: "13px" }} />
            Refresh
          </button>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#6366F1" }} />
            <span className="text-slate-500" style={{ fontSize: "12px" }}>Engagement</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#CBD5E1" }} />
            <span className="text-slate-500" style={{ fontSize: "12px" }}>Attention</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={engagementData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={engGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={attGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.10} />
                <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="engagement" name="Engagement" stroke="#6366F1" strokeWidth={2} fill={`url(#${engGradId})`} dot={{ r: 3, fill: "#6366F1", strokeWidth: 0 }} activeDot={{ r: 4 }} />
            <Area type="monotone" dataKey="attention" name="Attention" stroke="#CBD5E1" strokeWidth={2} fill={`url(#${attGradId})`} dot={{ r: 3, fill: "#CBD5E1", strokeWidth: 0 }} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Attention Score by Class */}
      <div className="bg-white rounded-2xl p-6" style={{ border: "1px solid #ECEEF4" }}>
        <div className="mb-5">
          <h3 className="text-slate-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
            Attention Score
          </h3>
          <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>By classroom — today</p>
        </div>

        <div className="space-y-3.5">
          {attentionData.map((item) => {
            const color =
              item.score >= 85
                ? { bar: "#6366F1", text: "#4F46E5", bg: "#EEF0FD" }
                : item.score >= 70
                ? { bar: "#14B8A6", text: "#0D9488", bg: "#F0FDF9" }
                : { bar: "#F59E0B", text: "#D97706", bg: "#FFFBEB" };
            return (
              <div key={item.class}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-slate-600" style={{ fontSize: "12.5px", fontWeight: 500 }}>{item.class}</span>
                  <span
                    className="rounded-full px-2 py-0.5"
                    style={{ fontSize: "11px", fontWeight: 600, background: color.bg, color: color.text }}
                  >
                    {item.score}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#F1F3F7" }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.score}%`, background: color.bar }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Classroom Environment */}
      <div className="xl:col-span-3 bg-white rounded-2xl p-6" style={{ border: "1px solid #ECEEF4" }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-slate-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
              Classroom Environment
            </h3>
            <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>Noise level (dB) · CO₂ (ppm) · Light (%) — Today</p>
          </div>
          <div className="flex items-center gap-5">
            {[
              { color: "#C084FC", label: "Noise (dB)" },
              { color: "#6366F1", label: "CO₂ (ppm)" },
              { color: "#FBBF24", label: "Light (%)" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                <span className="text-slate-400" style={{ fontSize: "12px" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={environmentData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="noise" name="Noise (dB)" stroke="#C084FC" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="co2" name="CO₂ (ppm)" stroke="#6366F1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="light" name="Light (%)" stroke="#FBBF24" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
