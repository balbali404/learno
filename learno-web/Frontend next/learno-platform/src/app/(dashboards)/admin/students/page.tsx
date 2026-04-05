"use client";

import { Search, Plus, MoreHorizontal, ChevronDown, Filter, Download } from "lucide-react";

const students = [
  { name: "Amir Kaddour", class: "4B", grade: "Grade 4", status: "active", attention: 85, avatar: "AK", avatarBg: "#E1F5FE", avatarColor: "#81D4FA" },
  { name: "Leila Mansouri", class: "3A", grade: "Grade 3", status: "active", attention: 62, avatar: "LM", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6" },
  { name: "Rami Salhi", class: "5C", grade: "Grade 5", status: "flagged", attention: 45, avatar: "RS", avatarBg: "#FFF1F2", avatarColor: "#F43F5E" },
  { name: "Yasmine Trabelsi", class: "2D", grade: "Grade 2", status: "active", attention: 91, avatar: "YT", avatarBg: "#EFF6FF", avatarColor: "#3B82F6" },
  { name: "Hamza Ben Ali", class: "1A", grade: "Grade 1", status: "active", attention: 78, avatar: "HB", avatarBg: "#F0FDF9", avatarColor: "#14B8A6" },
  { name: "Sara Gharbi", class: "4B", grade: "Grade 4", status: "flagged", attention: 53, avatar: "SG", avatarBg: "#FFFBEB", avatarColor: "#F59E0B" },
  { name: "Mohamed Jebali", class: "3A", grade: "Grade 3", status: "active", attention: 88, avatar: "MJ", avatarBg: "#E1F5FE", avatarColor: "#81D4FA" },
  { name: "Nour Chaabane", class: "5C", grade: "Grade 5", status: "active", attention: 76, avatar: "NC", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6" },
];

const statusConfig: Record<string, { dot: string; text: string; bg: string; label: string }> = {
  active: { dot: "#22C55E", text: "#16A34A", bg: "#F0FDF4", label: "Active" },
  flagged: { dot: "#F59E0B", text: "#D97706", bg: "#FFFBEB", label: "Flagged" },
};

export default function StudentsPage() {
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>Student Management</h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>Monitor enrollment, attention, and behavioral flags</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            <Filter style={{ width: "14px", height: "14px" }} /> Filter
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            <Download style={{ width: "14px", height: "14px" }} /> Export
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "none", background: "#81D4FA", fontSize: "13px", fontWeight: 600, color: "#fff", cursor: "pointer" }}>
            <Plus style={{ width: "14px", height: "14px" }} /> Add Student
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="animate-fade-in-up delay-1" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {[
          { label: "Total Students", value: "1,248", color: "#81D4FA" },
          { label: "Active Today", value: "1,102", color: "#22C55E" },
          { label: "Flagged", value: "23", color: "#F59E0B" },
          { label: "Avg. Attention", value: "74%", color: "#8B5CF6" },
        ].map((s) => (
          <div key={s.label} className="hover-lift" style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #ECEEF4" }}>
            <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>{s.label}</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1e293b" }}>{s.value}</p>
            <div style={{ marginTop: "8px", height: "3px", borderRadius: "99px", background: "#F1F3F7" }}>
              <div style={{ height: "100%", borderRadius: "99px", width: "65%", background: s.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="animate-fade-in-up delay-2" style={{ background: "#fff", borderRadius: "16px", border: "1px solid #ECEEF4", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
          <div style={{ position: "relative" }}>
            <Search style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "14px", height: "14px", color: "#94a3b8" }} />
            <input placeholder="Search students..." style={{ paddingLeft: "32px", paddingRight: "12px", padding: "8px 12px 8px 32px", borderRadius: "10px", border: "1px solid #ECEEF4", fontSize: "13px", width: "260px", outline: "none", background: "#F8F9FB" }} />
          </div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#FAFBFC" }}>
              {["Student", "Class", "Grade", "Status", "Attention Score", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "12px 20px", fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => {
              const status = statusConfig[s.status];
              const attColor = s.attention >= 80 ? "#81D4FA" : s.attention >= 60 ? "#14B8A6" : "#F59E0B";
              return (
                <tr key={s.name} className={`animate-fade-in-up delay-${i + 1}`} style={{ borderTop: "1px solid #F4F5F8" }}>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: s.avatarBg, flexShrink: 0 }}>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: s.avatarColor }}>{s.avatar}</span>
                      </div>
                      <span style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>{s.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#64748b" }}>{s.class}</td>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#64748b" }}>{s.grade}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "99px", background: status.bg }}>
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: status.dot }} />
                      <span style={{ fontSize: "12px", fontWeight: 600, color: status.text }}>{status.label}</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ flex: 1, height: "6px", borderRadius: "99px", background: "#F1F3F7" }}>
                        <div className="progress-fill" style={{ height: "100%", borderRadius: "99px", width: `${s.attention}%`, background: attColor }} />
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155", minWidth: "30px" }}>{s.attention}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <button style={{ width: "28px", height: "28px", borderRadius: "8px", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <MoreHorizontal style={{ width: "15px", height: "15px", color: "#94a3b8" }} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
