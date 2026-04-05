"use client";

import { FileText, Download, Calendar, Filter, FileBarChart, Presentation, FilePieChart } from "lucide-react";

const recentReports = [
  { id: "REP-01", name: "Weekly Engagement Summary", date: "April 2, 2026", type: "PDF", size: "2.4 MB", icon: FileBarChart, color: "#81D4FA", bg: "#E1F5FE" },
  { id: "REP-02", name: "Grade 4 Behavioral Insights", date: "April 1, 2026", type: "CSV", size: "1.1 MB", icon: FilePieChart, color: "#8B5CF6", bg: "#F5F3FF" },
  { id: "REP-03", name: "Monthly Environmental Data", date: "March 31, 2026", type: "Excel", size: "4.8 MB", icon: FileText, color: "#14B8A6", bg: "#F0FDF9" },
  { id: "REP-04", name: "School Administrator Presentation", date: "March 28, 2026", type: "PPTX", size: "12.5 MB", icon: Presentation, color: "#F59E0B", bg: "#FFFBEB" },
];

const reportTemplates = [
  { title: "Engagement Analysis", desc: "Detailed breakdown of attention and engagement per class.", freq: "Weekly" },
  { title: "Environmental Health", desc: "CO2, noise, and lighting metrics correlation with focus.", freq: "Monthly" },
  { title: "Student Support Needs", desc: "List of flagged students and recommended interventions.", freq: "Daily" },
];

export default function ReportsPage() {
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>Reports & Documents</h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>Generate, view, and export analytical reports</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            <Calendar style={{ width: "14px", height: "14px" }} /> Date Range
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "none", background: "#81D4FA", fontSize: "13px", fontWeight: 600, color: "#fff", cursor: "pointer" }}>
            <PlusIcon /> Generate Report
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
        {reportTemplates.map((t, i) => (
          <div key={t.title} className={`hover-lift animate-fade-in-up delay-${i + 1}`} style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #ECEEF4", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: "#81D4FA" }} />
            <h3 style={{ fontSize: "15px", fontWeight: 600, color: "#1e293b", marginBottom: "8px" }}>{t.title}</h3>
            <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "16px", minHeight: "40px" }}>{t.desc}</p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#94a3b8", background: "#F1F5F9", padding: "2px 8px", borderRadius: "99px" }}>{t.freq}</span>
              <button style={{ background: "transparent", border: "none", color: "#0277BD", fontSize: "13px", fontWeight: 500, cursor: "pointer" }}>Customize</button>
            </div>
          </div>
        ))}
      </div>

      <div className="animate-fade-in-up delay-4" style={{ background: "#fff", borderRadius: "16px", border: "1px solid #ECEEF4", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
          <h3 style={{ fontWeight: 600, fontSize: "0.95rem", color: "#334155" }}>Recent Reports</h3>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#64748b", background: "transparent", border: "none", cursor: "pointer" }}>
            <Filter style={{ width: "14px", height: "14px" }} /> Filter
          </button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#FAFBFC" }}>
              {["Report Name", "Date Generated", "Format", "Size", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "12px 20px", fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentReports.map((r) => {
              const Icon = r.icon;
              return (
                <tr key={r.id} style={{ borderTop: "1px solid #F4F5F8" }}>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: r.bg }}>
                        <Icon style={{ width: "18px", height: "18px", color: r.color }} />
                      </div>
                      <div>
                        <p style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>{r.name}</p>
                        <p style={{ fontSize: "11px", color: "#94a3b8" }}>{r.id}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#64748b" }}>{r.date}</td>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#64748b" }}>
                    <span style={{ padding: "2px 8px", borderRadius: "6px", background: "#F1F5F9", fontWeight: 500 }}>{r.type}</span>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#64748b" }}>{r.size}</td>
                  <td style={{ padding: "14px 20px", textAlign: "right" }}>
                    <button style={{ padding: "6px 12px", borderRadius: "8px", border: "1px solid #ECEEF4", background: "#fff", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 500, color: "#475569", cursor: "pointer" }}>
                      <Download style={{ width: "14px", height: "14px" }} /> Download
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  )
}
