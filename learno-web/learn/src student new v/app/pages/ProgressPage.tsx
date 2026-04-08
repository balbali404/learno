import { useState } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Trophy, Star, Medal, Crown, Zap } from "lucide-react";

// ── Subject Mastery Radar ───────────────────────────────────────────────────
const radarData = [
  { subject: "Biology", A: 85 },
  { subject: "Math", A: 60 },
  { subject: "History", A: 90 },
  { subject: "CS", A: 45 },
  { subject: "Physics", A: 55 },
  { subject: "English", A: 75 },
];

// ── Leaderboard ──────────────────────────────────────────────────────────────
const leaderboard = [
  { rank: 1, name: "Sophia R.", xp: 1240, avatar: "🦁", isMe: false },
  { rank: 2, name: "Alex T.", xp: 980, avatar: "🐺", isMe: true },
  { rank: 3, name: "Jordan K.", xp: 870, avatar: "🦊", isMe: false },
  { rank: 4, name: "Maya L.", xp: 750, avatar: "🐻", isMe: false },
  { rank: 5, name: "Chris M.", xp: 640, avatar: "🐼", isMe: false },
];

// ── Achievements ─────────────────────────────────────────────────────────────
const achievements = [
  { icon: "🔥", label: "Week Warrior", desc: "7-day streak", earned: true },
  { icon: "⚡", label: "Speed Reader", desc: "Finish 3 lessons in 1 day", earned: true },
  { icon: "🧠", label: "Brainiac", desc: "Score 100% on 5 challenges", earned: true },
  { icon: "🏆", label: "Top Scholar", desc: "Reach Level 10", earned: false },
  { icon: "🌟", label: "All-Rounder", desc: "Complete all subjects", earned: false },
  { icon: "🎯", label: "Sharpshooter", desc: "Zero mistakes in a lesson", earned: false },
];

// ── Weekly Progress Summary ──────────────────────────────────────────────────
const weeklyData = [
  { day: "Mon", lessons: 3, xp: 120 },
  { day: "Tue", lessons: 2, xp: 80 },
  { day: "Wed", lessons: 4, xp: 160 },
  { day: "Thu", lessons: 1, xp: 40 },
  { day: "Fri", lessons: 3, xp: 120 },
  { day: "Sat", lessons: 0, xp: 0 },
  { day: "Sun", lessons: 2, xp: 80 },
];
const maxXP = Math.max(...weeklyData.map((d) => d.xp));

const rankIcons = [
  <Crown key={1} size={16} style={{ color: "#FFD700" }} />,
  <Medal key={2} size={16} style={{ color: "#C0C0C0" }} />,
  <Medal key={3} size={16} style={{ color: "#CD7F32" }} />,
];

export function ProgressPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "leaderboard" | "achievements">(
    "overview"
  );

  return (
    <div className="flex flex-col gap-6 relative z-10">
      {/* Header */}
      <div>
        <h1 className="font-bold text-2xl" style={{ color: "#2F3A4A" }}>
          Progress 📈
        </h1>
        <p className="text-sm mt-1" style={{ color: "#000000" }}>
          Track your learning journey across all subjects.
        </p>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-2 p-1 rounded-2xl w-fit"
        style={{ background: "#EAF4FB", border: "1px solid #D6EAF8" }}
      >
        {(["overview", "leaderboard", "achievements"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-1.5 rounded-xl text-sm font-medium capitalize transition-all"
            style={{
              background: activeTab === tab ? "#FFFFFF" : "transparent",
              color: activeTab === tab ? "#2F3A4A" : "#000000",
              boxShadow: activeTab === tab ? "0 1px 4px rgba(111,168,220,0.2)" : "none",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ─────────────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Lessons Completed", value: "12", icon: "📚" },
              { label: "Total XP", value: "980", icon: "⚡" },
              { label: "Avg. Score", value: "84%", icon: "🎯" },
              { label: "Study Hours", value: "24h", icon: "⏱️" },
            ].map(({ label, value, icon }) => (
              <div
                key={label}
                className="rounded-2xl p-4 text-center"
                style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
              >
                <div className="text-2xl mb-1">{icon}</div>
                <p className="font-bold text-xl" style={{ color: "#2F3A4A" }}>
                  {value}
                </p>
                <p className="text-[10px]" style={{ color: "#000000" }}>
                  {label}
                </p>
              </div>
            ))}
          </div>

          {/* Weekly Bar Chart */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <p className="text-sm font-bold mb-4" style={{ color: "#2F3A4A" }}>
              This Week's Activity
            </p>
            <div className="flex items-end gap-2 h-32">
              {weeklyData.map(({ day, xp }) => (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-lg transition-all"
                    style={{
                      height: `${maxXP > 0 ? (xp / maxXP) * 100 : 0}%`,
                      background:
                        xp > 0
                          ? "linear-gradient(180deg, #51B8B8, #51B8B8)"
                          : "#EAF4FB",
                      minHeight: 4,
                    }}
                  />
                  <span className="text-[9px]" style={{ color: "#000000" }}>
                    {day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Radar Chart */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <p className="text-sm font-bold mb-4" style={{ color: "#2F3A4A" }}>
              Subject Mastery
            </p>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#D6EAF8" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: "#000000", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#FFFFFF",
                      border: "1px solid #D6EAF8",
                      borderRadius: 12,
                      color: "#2F3A4A",
                      fontSize: 12,
                    }}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="A"
                    stroke="#51B8B8"
                    fill="#51B8B8"
                    fillOpacity={0.25}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {/* ── Leaderboard Tab ──────────────────────────────────────────────── */}
      {activeTab === "leaderboard" && (
        <div
          className="rounded-2xl p-5"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={16} style={{ color: "#51B8B8" }} />
            <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
              Class Leaderboard
            </span>
            <span
              className="ml-auto text-xs px-2 py-0.5 rounded-full"
              style={{ background: "#EAF4FB", color: "#000000" }}
            >
              This Week
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {leaderboard.map((entry) => (
              <div
                key={entry.rank}
                className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                style={{
                  background: entry.isMe ? "#EAF4FB" : "#F7FBFF",
                  border: `1px solid ${entry.isMe ? "#6FA8DC" : "#D6EAF8"}`,
                }}
              >
                <span className="w-5 flex items-center justify-center">
                  {entry.rank <= 3 ? rankIcons[entry.rank - 1] : (
                    <span className="text-xs" style={{ color: "#000000" }}>
                      {entry.rank}
                    </span>
                  )}
                </span>
                <span className="text-xl">{entry.avatar}</span>
                <span
                  className="flex-1 text-sm font-medium"
                  style={{ color: entry.isMe ? "#51B8B8" : "#2F3A4A" }}
                >
                  {entry.name} {entry.isMe && "(You)"}
                </span>
                <div className="flex items-center gap-1">
                  <Zap size={12} style={{ color: "#FFA500" }} />
                  <span className="text-xs font-semibold" style={{ color: "#2F3A4A" }}>
                    {entry.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Achievements Tab ─────────────────────────────────────────────── */}
      {activeTab === "achievements" && (
        <div>
          <p className="text-xs mb-4" style={{ color: "#000000" }}>
            {achievements.filter((a) => a.earned).length} / {achievements.length} achievements earned
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {achievements.map((a) => (
              <div
                key={a.label}
                className="rounded-2xl p-4 flex flex-col items-center text-center gap-2"
                style={{
                  background: a.earned ? "#FFFFFF" : "#F7FBFF",
                  border: `1px solid ${a.earned ? "#C2DFF5" : "#EAF4FB"}`,
                  opacity: a.earned ? 1 : 0.5,
                }}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: a.earned ? "#EAF4FB" : "#F7FBFF" }}
                >
                  {a.earned ? a.icon : "🔒"}
                </div>
                <div>
                  <p className="text-xs font-bold" style={{ color: "#2F3A4A" }}>
                    {a.label}
                  </p>
                  <p className="text-[10px]" style={{ color: "#000000" }}>
                    {a.desc}
                  </p>
                </div>
                {a.earned && (
                  <span
                    className="text-[9px] px-2 py-0.5 rounded-full"
                    style={{ background: "#EAF4FB", color: "#51B8B8" }}
                  >
                    ✓ Earned
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
