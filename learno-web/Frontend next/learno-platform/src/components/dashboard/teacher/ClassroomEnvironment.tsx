"use client";

import React from "react";
import { Activity, Volume2, CloudFog, Sun, Thermometer, AlertCircle } from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";

type EnvLevel = 'good' | 'moderate' | 'poor';

const envCfg: Record<EnvLevel, { label: string; bar: string; text: string }> = {
  good:     { label: 'Good',     bar: 'bg-green-400',  text: 'text-green-700'  },
  moderate: { label: 'Moderate', bar: 'bg-amber-400',  text: 'text-amber-700'  },
  poor:     { label: 'Poor',     bar: 'bg-red-400',    text: 'text-red-700'    },
};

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

function EnvironmentScore() {
  const score = 76;
  const circumference = 2 * Math.PI * 38;
  const filled = (score / 100) * circumference * 0.75;

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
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

      <div className="mt-4 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
        Overall optimal · Noise slightly elevated — consider closing the door.
      </div>
    </div>
  );
}

export function ClassroomEnvironment() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Activity size={16} className="text-slate-400" />
        <h2 className="font-semibold text-slate-800">Classroom Environment</h2>
        <span className="text-xs text-slate-400 ml-1">Live sensors</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <EnvironmentScore />

        <div className="bg-white rounded-xl border border-slate-100 px-5 py-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-1">Sensor Readings</p>
          <p className="text-xs text-slate-400 mb-3">Thresholds: Noise &lt;55dB · CO₂ &lt;600ppm · Light 70–95% · Temp 20–24°C</p>
          <EnvRow icon={Volume2}     label="Noise"       value="47"  unit="dB"  pct={52} level="moderate" />
          <EnvRow icon={CloudFog}    label="CO₂"         value="440" unit="ppm" pct={44} level="good"     />
          <EnvRow icon={Sun}         label="Light"       value="88"  unit="%"   pct={88} level="good"     />
          <EnvRow icon={Thermometer} label="Temperature" value="22"  unit="°C"  pct={65} level="good"     />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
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
  );
}
