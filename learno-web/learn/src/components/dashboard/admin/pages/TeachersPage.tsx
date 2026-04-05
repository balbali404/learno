'use client';

import { useState } from "react";
import { Search, Plus, MoreHorizontal, Mail, Phone, Star } from "lucide-react";

const teachers = [
  { id: 1, name: "Dr. Amina Laroussi", subject: "Mathematics", classes: 4, students: 108, rating: 4.9, status: "active", email: "a.laroussi@learno.edu", phone: "+216 71 234 567", avatar: "AL", avatarBg: "#EEF0FD", avatarColor: "#6366F1", experience: "8 yrs" },
  { id: 2, name: "Mr. Khalil Mansour", subject: "Science & Biology", classes: 3, students: 82, rating: 4.7, status: "active", email: "k.mansour@learno.edu", phone: "+216 71 234 568", avatar: "KM", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6", experience: "5 yrs" },
  { id: 3, name: "Ms. Fatma Ben Salah", subject: "English Language", classes: 5, students: 132, rating: 4.8, status: "active", email: "f.bensalah@learno.edu", phone: "+216 71 234 569", avatar: "FB", avatarBg: "#FFFBEB", avatarColor: "#F59E0B", experience: "12 yrs" },
  { id: 4, name: "Mr. Youssef Trabelsi", subject: "History & Geography", classes: 4, students: 96, rating: 4.5, status: "away", email: "y.trabelsi@learno.edu", phone: "+216 71 234 570", avatar: "YT", avatarBg: "#F0FDF9", avatarColor: "#14B8A6", experience: "6 yrs" },
  { id: 5, name: "Ms. Rania Hamdi", subject: "Art & Design", classes: 2, students: 48, rating: 4.6, status: "inactive", email: "r.hamdi@learno.edu", phone: "+216 71 234 571", avatar: "RH", avatarBg: "#FFF1F2", avatarColor: "#F43F5E", experience: "3 yrs" },
  { id: 6, name: "Mr. Sami Oueslati", subject: "Physical Education", classes: 6, students: 156, rating: 4.9, status: "active", email: "s.oueslati@learno.edu", phone: "+216 71 234 572", avatar: "SO", avatarBg: "#EFF6FF", avatarColor: "#3B82F6", experience: "10 yrs" },
  { id: 7, name: "Ms. Inès Chaabane", subject: "French Literature", classes: 3, students: 78, rating: 4.4, status: "active", email: "i.chaabane@learno.edu", phone: "+216 71 234 573", avatar: "IC", avatarBg: "#F0FDF9", avatarColor: "#14B8A6", experience: "7 yrs" },
];

const statusConfig: Record<string, { dot: string; bg: string; color: string; label: string }> = {
  active: { dot: "#22C55E", bg: "#F0FDF4", color: "#16A34A", label: "Active" },
  away: { dot: "#F59E0B", bg: "#FFFBEB", color: "#D97706", label: "Away" },
  inactive: { dot: "#CBD5E1", bg: "#F8FAFC", color: "#64748B", label: "Offline" },
};

export function TeachersPage() {
  const [search, setSearch] = useState("");

  const filtered = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Teachers", value: "67", sub: "Active faculty", color: "#6366F1", bg: "#EEF0FD" },
          { label: "Classes Today", value: "24", sub: "In session now", color: "#14B8A6", bg: "#F0FDF9" },
          { label: "Avg. Rating", value: "4.7", sub: "Teacher satisfaction", color: "#F59E0B", bg: "#FFFBEB" },
          { label: "New This Month", value: "3", sub: "Recently onboarded", color: "#8B5CF6", bg: "#F5F3FF" },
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

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <h3 className="text-slate-700" style={{ fontSize: "0.9rem", fontWeight: 600 }}>All Teachers</h3>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ width: "14px", height: "14px" }} />
              <input
                type="text"
                placeholder="Search teachers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-2 rounded-xl focus:outline-none"
                style={{ background: "#F4F5F8", border: "1px solid #ECEEF4", fontSize: "13px", width: "200px" }}
              />
            </div>
            <button
              className="flex items-center gap-1.5 text-white px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              style={{ fontSize: "13px", fontWeight: 600, background: "#81D4FA" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#4FC3F7"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#81D4FA"}
            >
              <Plus style={{ width: "14px", height: "14px" }} />
              Add Teacher
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "#FAFBFC" }}>
                {["Teacher", "Subject", "Classes", "Students", "Rating", "Status", "Contact", ""].map((h) => (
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
              {filtered.map((t) => {
                const status = statusConfig[t.status];
                return (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors" style={{ borderTop: "1px solid #F4F5F8" }}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: t.avatarBg }}>
                          <span style={{ fontSize: "11px", fontWeight: 700, color: t.avatarColor }}>{t.avatar}</span>
                        </div>
                        <div>
                          <p className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{t.name}</p>
                          <p className="text-slate-400" style={{ fontSize: "11.5px" }}>{t.experience} experience</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-500" style={{ fontSize: "13px" }}>{t.subject}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{t.classes}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-600" style={{ fontSize: "13px" }}>{t.students}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <Star style={{ width: "13px", height: "13px", color: "#F59E0B", fill: "#F59E0B" }} />
                        <span className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{t.rating}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: status.bg }}>
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: status.dot }} />
                        <span style={{ fontSize: "12px", fontWeight: 600, color: status.color }}>{status.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                          style={{ background: "transparent" }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#E1F5FE"}
                          onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                          title={t.email}
                        >
                          <Mail style={{ width: "14px", height: "14px", color: "#0277BD" }} />
                        </button>
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer" title={t.phone}>
                          <Phone style={{ width: "14px", height: "14px", color: "#64748B" }} />
                        </button>
                      </div>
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

        <div className="px-6 py-4" style={{ borderTop: "1px solid #ECEEF4", background: "#FAFBFC" }}>
          <p className="text-slate-400" style={{ fontSize: "13px" }}>Showing {filtered.length} of {teachers.length} teachers</p>
        </div>
      </div>
    </div>
  );
}
