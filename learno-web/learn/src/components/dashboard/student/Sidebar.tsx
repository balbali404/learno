"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Brain, Trophy } from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";

const navItems = [
  { icon: Home, label: "Home", href: "/student", desc: "Dashboard overview", exact: true },
  { icon: BookOpen, label: "My Lessons", href: "/student/lessons", desc: "Your learning path" },
  { icon: Trophy, label: "Quizzes", href: "/student/quizzes", desc: "Test your knowledge" },
];

const radarData = [
  { subject: "Math", A: 90 },
  { subject: "Biology", A: 75 },
  { subject: "History", A: 45 },
  { subject: "Physics", A: 60 },
  { subject: "English", A: 30 },
];

const streakDays = ["M", "T", "W", "T", "F", "S", "S"];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col h-full shrink-0 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5 border-b border-gray-100">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <Brain size={16} strokeWidth={2.5} className="text-white" />
        </div>
        <div>
          <span className="text-gray-900 font-bold tracking-tight">Learno</span>
          <div className="text-[10px] text-gray-400 tracking-wide uppercase">Study Smart</div>
        </div>
      </div>

      {/* User greeting */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Image
            src="/student/alex-avatar.svg"
            alt="Alex profile"
            width={32}
            height={32}
            className="rounded-full shrink-0"
            priority
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 leading-none truncate">Alex M.</p>
            <p className="text-xs text-gray-400 mt-0.5">Grade 10 · Level 12</p>
          </div>
          <div className="ml-auto text-right shrink-0">
            <p className="text-xs font-semibold text-orange-500">🔥 5</p>
            <p className="text-[10px] text-gray-400">streak</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.exact ? pathname === item.href : pathname.startsWith(item.href);

          return (
            <Link key={item.label} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <item.icon
                  size={16}
                  strokeWidth={2}
                  className={isActive ? "text-blue-600" : "text-gray-400"}
                />
                <div>
                  <p className={`text-sm font-medium leading-none ${isActive ? "text-blue-700" : "text-gray-700"}`}>
                    {item.label}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{item.desc}</p>
                </div>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Today's Goal */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
          Today's Goal
        </p>
        <div className="space-y-2.5">
          {[
            { label: "Complete Biology Ch.3", done: false },
            { label: "Quiz: Quadratic Equations", done: true },
            { label: "Read 20 minutes", done: true },
          ].map((g, i) => (
            <div key={i} className={`flex items-center gap-2.5 text-xs ${g.done ? "text-gray-400 line-through" : "text-gray-600"}`}>
              <div
                className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                  g.done ? "bg-green-500 border-green-500" : "border-gray-300"
                }`}
              >
                {g.done && <span className="text-white text-[8px]">✓</span>}
              </div>
              <span className="leading-snug">{g.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-gray-400 mb-1.5">
            <span>Daily progress</span>
            <span className="font-semibold text-gray-600">2 / 3</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-blue-500 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Subject Mastery Radar */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Subject Mastery
        </p>
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius={48}>
              <PolarGrid stroke="#e5e7eb" strokeWidth={1} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 9, fontWeight: 600, fill: "#9ca3af" }}
              />
              <Radar
                dataKey="A"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="#3b82f6"
                fillOpacity={0.12}
                dot={{ r: 2.5, fill: "#3b82f6", stroke: "#fff", strokeWidth: 1.5 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Streak tracker */}
      <div className="px-4 py-4">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🔥</span>
            <div>
              <p className="text-sm font-semibold text-gray-800">5-day streak!</p>
              <p className="text-xs text-gray-400">Keep it up 🚀</p>
            </div>
          </div>
          <div className="flex gap-1">
            {streakDays.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full h-1.5 rounded-full ${
                    i < 5 ? "bg-orange-400" : "bg-gray-200"
                  }`}
                />
                <span className={`text-[9px] font-medium ${i < 5 ? "text-orange-500" : "text-gray-300"}`}>
                  {day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
