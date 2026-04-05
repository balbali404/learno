'use client';

import { useState } from "react";
import { Search, Plus, Filter, ChevronRight, MoreHorizontal } from "lucide-react";

const tabs = ["All Students", "Active", "At Risk", "Flagged"];

const students = [
  { id: 1, name: "Amir Khelil", class: "4B", grade: "Grade 4", avatar: "AK", avatarBg: "#FFFBEB", avatarColor: "#F59E0B", status: "risk", engagement: 38, attendance: 82, flag: "Low attention" },
  { id: 2, name: "Leila Mansour", class: "3A", grade: "Grade 3", avatar: "LM", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6", status: "flagged", engagement: 55, attendance: 91, flag: "Sensory sensitivity" },
  { id: 3, name: "Rami Saidi", class: "5C", grade: "Grade 5", avatar: "RS", avatarBg: "#FFF1F2", avatarColor: "#F43F5E", status: "risk", engagement: 44, attendance: 74, flag: "Engagement drop" },
  { id: 4, name: "Yasmine Turki", class: "2D", grade: "Grade 2", avatar: "YT", avatarBg: "#EFF6FF", avatarColor: "#3B82F6", status: "flagged", engagement: 61, attendance: 88, flag: "Distraction flags" },
  { id: 5, name: "Omar Belhadj", class: "4A", grade: "Grade 4", avatar: "OB", avatarBg: "#F0FDF9", avatarColor: "#14B8A6", status: "active", engagement: 87, attendance: 97, flag: null },
  { id: 6, name: "Sara Chabbi", class: "6B", grade: "Grade 6", avatar: "SC", avatarBg: "#EEF0FD", avatarColor: "#6366F1", status: "active", engagement: 92, attendance: 99, flag: null },
  { id: 7, name: "Karim Najjar", class: "5A", grade: "Grade 5", avatar: "KN", avatarBg: "#FFFBEB", avatarColor: "#F59E0B", status: "active", engagement: 76, attendance: 93, flag: null },
  { id: 8, name: "Nour Brahim", class: "3C", grade: "Grade 3", avatar: "NB", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6", status: "active", engagement: 84, attendance: 96, flag: null },
  { id: 9, name: "Hana Dridi", class: "2B", grade: "Grade 2", avatar: "HD", avatarBg: "#FFF1F2", avatarColor: "#F43F5E", status: "risk", engagement: 48, attendance: 79, flag: "Low attendance" },
  { id: 10, name: "Tarek Jlassi", class: "6A", grade: "Grade 6", avatar: "TJ", avatarBg: "#F0FDF9", avatarColor: "#14B8A6", status: "active", engagement: 89, attendance: 95, flag: null },
];

const statusBadge: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: "#F0FDF4", color: "#16A34A", label: "Active" },
  risk: { bg: "#FFFBEB", color: "#D97706", label: "At Risk" },
  flagged: { bg: "#FFF1F2", color: "#E11D48", label: "Flagged" },
};

export function StudentsPage() {
  const [activeTab, setActiveTab] = useState("All Students");
  const [search, setSearch] = useState("");

  const filtered = students.filter((s) => {
    const matchTab =
      activeTab === "All Students" ||
      (activeTab === "Active" && s.status === "active") ||
      (activeTab === "At Risk" && s.status === "risk") ||
      (activeTab === "Flagged" && s.status === "flagged");
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.class.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Students", value: "1,248", sub: "Enrolled this year", color: "#6366F1", bg: "#EEF0FD" },
          { label: "Active", value: "1,174", sub: "Attending regularly", color: "#16A34A", bg: "#F0FDF4" },
          { label: "At Risk", value: "54", sub: "Need monitoring", color: "#D97706", bg: "#FFFBEB" },
          { label: "Flagged", value: "20", sub: "Require intervention", color: "#E11D48", bg: "#FFF1F2" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5" style={{ border: "1px solid #ECEEF4" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: s.bg }}>
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
            </div>
            <p className="text-slate-800" style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }}>{s.value}</p>
            <p className="text-slate-600 mt-1" style={{ fontSize: "13px", fontWeight: 500 }}>{s.label}</p>
            <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        {/* Top bar */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-1.5 rounded-xl transition-all cursor-pointer"
                style={{
                  fontSize: "13px",
                  fontWeight: activeTab === tab ? 600 : 500,
                  background: activeTab === tab ? "#EEF0FD" : "transparent",
                  color: activeTab === tab ? "#6366F1" : "#64748B",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ width: "14px", height: "14px" }} />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-2 rounded-xl focus:outline-none transition-all"
                style={{ background: "#F4F5F8", border: "1px solid #ECEEF4", fontSize: "13px", width: "180px" }}
              />
            </div>
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              style={{ fontSize: "13px", border: "1px solid #ECEEF4" }}
            >
              <Filter style={{ width: "14px", height: "14px" }} />
              Filter
            </button>
            <button
              className="flex items-center gap-1.5 text-white px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              style={{ fontSize: "13px", fontWeight: 600, background: "#81D4FA" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#4FC3F7"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#81D4FA"}
            >
              <Plus style={{ width: "14px", height: "14px" }} />
              Add Student
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "#FAFBFC" }}>
                {["Student", "Class", "Status", "Engagement", "Attendance", "Flag", ""].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3 text-slate-400 uppercase"
                    style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const badge = statusBadge[s.status];
                const engColor = s.engagement >= 75 ? "#6366F1" : s.engagement >= 55 ? "#F59E0B" : "#F43F5E";
                return (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors" style={{ borderTop: "1px solid #F4F5F8" }}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: s.avatarBg }}>
                          <span style={{ fontSize: "11px", fontWeight: 700, color: s.avatarColor }}>{s.avatar}</span>
                        </div>
                        <div>
                          <p className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{s.name}</p>
                          <p className="text-slate-400" style={{ fontSize: "12px" }}>{s.grade}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-500" style={{ fontSize: "13px" }}>Class {s.class}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full px-2.5 py-1" style={{ fontSize: "11.5px", fontWeight: 600, background: badge.bg, color: badge.color }}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 rounded-full overflow-hidden" style={{ background: "#F1F3F7" }}>
                          <div className="h-full rounded-full" style={{ width: `${s.engagement}%`, background: engColor }} />
                        </div>
                        <span className="text-slate-600" style={{ fontSize: "12px", fontWeight: 600 }}>{s.engagement}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-600" style={{ fontSize: "13px", fontWeight: 500 }}>{s.attendance}%</span>
                    </td>
                    <td className="px-5 py-3.5">
                      {s.flag ? (
                        <span className="rounded-full px-2 py-0.5" style={{ fontSize: "11px", fontWeight: 500, background: "#FFFBEB", color: "#D97706" }}>
                          {s.flag}
                        </span>
                      ) : (
                        <span className="text-slate-300" style={{ fontSize: "12px" }}>—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <button className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer">
                        <MoreHorizontal className="text-slate-400" style={{ width: "15px", height: "15px" }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: "1px solid #ECEEF4", background: "#FAFBFC" }}>
          <p className="text-slate-400" style={{ fontSize: "13px" }}>Showing {filtered.length} of {students.length} students</p>
          <button
            className="flex items-center gap-1 cursor-pointer transition-colors"
            style={{ fontSize: "13px", fontWeight: 600, color: "#0277BD" }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#01579B"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#0277BD"}
          >
            View all records
            <ChevronRight style={{ width: "14px", height: "14px" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
