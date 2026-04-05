import { TrendingUp, Award, Zap } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from "recharts";

const data = [
  { name: "Mon", score: 40 },
  { name: "Tue", score: 65 },
  { name: "Wed", score: 55 },
  { name: "Thu", score: 85 },
  { name: "Fri", score: 70 },
  { name: "Sat", score: 90 },
  { name: "Sun", score: 95 },
];

const subjects = [
  { label: "Biology",     pct: 75, color: "bg-teal-500" },
  { label: "Mathematics", pct: 30, color: "bg-blue-500" },
  { label: "History",     pct: 10, color: "bg-amber-500" },
];

export function ProgressOverview() {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp size={15} className="text-blue-500" strokeWidth={2} />
          <p className="text-sm font-semibold text-gray-800">Your Progress</p>
        </div>
        <span className="text-[11px] font-medium text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-md">
          +15% this week
        </span>
      </div>

      {/* Achievement banner */}
      <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3 mb-4">
        <div className="p-1.5 bg-white border border-gray-200 rounded-lg">
          <Award size={16} className="text-amber-500" strokeWidth={2} />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-800">You're doing great!</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Keep up the fantastic work 🌟</p>
        </div>
      </div>

      {/* Subject bars */}
      <div className="space-y-3 mb-4">
        {subjects.map((s) => (
          <div key={s.label}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-600">{s.label}</span>
              <span className="text-[11px] font-medium text-gray-500">{s.pct}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${s.color} transition-all`}
                style={{ width: `${s.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <Zap size={13} className="text-amber-400" strokeWidth={2} />
          <p className="text-xs font-medium text-gray-700">Weekly Activity</p>
        </div>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 500 }}
                dy={6}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  fontSize: "12px",
                  fontWeight: 500,
                }}
                itemStyle={{ color: "#3b82f6" }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#areaGrad)"
                dot={{ r: 3, fill: "#3b82f6", strokeWidth: 1.5, stroke: "#fff" }}
                activeDot={{ r: 5, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
