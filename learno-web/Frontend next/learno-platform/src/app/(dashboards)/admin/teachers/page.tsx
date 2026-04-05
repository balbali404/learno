"use client";

import { useState } from "react";
import { Plus, MoreHorizontal, Mail, X, User, GraduationCap, ArrowRight } from "lucide-react";

// Initial data
const INITIAL_TEACHERS = [
  { name: "Dr. Amina Laroussi", subject: "Mathematics", email: "amina.l@learno.edu", status: "active", classes: 4, lastActivity: "2 min ago", avatar: "AL", avatarBg: "#E1F5FE", avatarColor: "#81D4FA" },
  { name: "Mr. Khalil Mansour", subject: "Science & Biology", email: "khalil.m@learno.edu", status: "active", classes: 3, lastActivity: "18 min ago", avatar: "KM", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6" },
  { name: "Ms. Fatma Ben Salah", subject: "English Language", email: "fatma.b@learno.edu", status: "active", classes: 5, lastActivity: "35 min ago", avatar: "FB", avatarBg: "#FFFBEB", avatarColor: "#F59E0B" },
  { name: "Mr. Youssef Trabelsi", subject: "History & Geography", email: "youssef.t@learno.edu", status: "away", classes: 3, lastActivity: "2 hrs ago", avatar: "YT", avatarBg: "#F0FDF9", avatarColor: "#14B8A6" },
  { name: "Ms. Rania Hamdi", subject: "Art & Design", email: "rania.h@learno.edu", status: "inactive", classes: 2, lastActivity: "Yesterday", avatar: "RH", avatarBg: "#FFF1F2", avatarColor: "#F43F5E" },
  { name: "Mr. Sami Oueslati", subject: "Physical Education", email: "sami.o@learno.edu", status: "active", classes: 6, lastActivity: "Just now", avatar: "SO", avatarBg: "#EFF6FF", avatarColor: "#3B82F6" },
];

const statusConfig: Record<string, { dot: string; text: string; bg: string; label: string }> = {
  active: { dot: "#22C55E", text: "#16A34A", bg: "#F0FDF4", label: "Active" },
  away: { dot: "#F59E0B", text: "#D97706", bg: "#FFFBEB", label: "Away" },
  inactive: { dot: "#CBD5E1", text: "#64748B", bg: "#F8FAFC", label: "Offline" },
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ name: "", email: "", subject: "" });

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const names = newTeacher.name.split(" ");
    const initials = names.length > 1 ? names[0][0] + names[names.length - 1][0] : names[0][0];
    
    const teacher = {
      ...newTeacher,
      status: "active",
      classes: 0,
      lastActivity: "Just now",
      avatar: initials.toUpperCase(),
      avatarBg: "#F3F4F6",
      avatarColor: "#6B7280"
    };

    setTeachers([teacher, ...teachers]);
    setIsModalOpen(false);
    setNewTeacher({ name: "", email: "", subject: "" });
  };

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>Teacher Management</h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>Manage teaching staff and class assignments</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            <Mail style={{ width: "14px", height: "14px" }} /> Invite
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "none", background: "#81D4FA", fontSize: "13px", fontWeight: 600, color: "#fff", cursor: "pointer" }}
          >
            <Plus style={{ width: "14px", height: "14px" }} /> Add Teacher
          </button>
        </div>
      </div>

      {/* Teacher cards grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
        {teachers.map((t, i) => {
          const status = statusConfig[t.status];
          return (
            <div key={t.name + i} className={`hover-lift animate-fade-in-up`} style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4", animationDelay: `${i * 0.05}s` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: t.avatarBg }}>
                    <span style={{ fontSize: "13px", fontWeight: 700, color: t.avatarColor }}>{t.avatar}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b" }}>{t.name}</p>
                    <p style={{ fontSize: "12px", color: "#94a3b8" }}>{t.subject}</p>
                  </div>
                </div>
                <button style={{ width: "28px", height: "28px", borderRadius: "8px", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <MoreHorizontal style={{ width: "15px", height: "15px", color: "#94a3b8" }} />
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "99px", background: status.bg }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: status.dot }} />
                  <span style={{ fontSize: "12px", fontWeight: 600, color: status.text }}>{status.label}</span>
                </div>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>{t.lastActivity}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderTop: "1px solid #F4F5F8" }}>
                <div>
                  <p style={{ fontSize: "11px", color: "#94a3b8" }}>Classes</p>
                  <p style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b" }}>{t.classes}</p>
                </div>
                <div>
                  <p style={{ fontSize: "11px", color: "#94a3b8" }}>Email</p>
                  <p style={{ fontSize: "12px", color: "#0277BD" }}>{t.email}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Teacher Modal */}
      {isModalOpen && (
        <div 
          style={{ 
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
            background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 
          }}
          className="animate-fade-in"
        >
          <div 
            style={{ 
              width: "100%", maxWidth: "450px", background: "#fff", 
              borderRadius: "24px", padding: "32px", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
            }}
            className="animate-scale-in"
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#E1F5FE", display: "flex", alignItems: "center", justifyContent: "center" }}>
                   <Plus style={{ width: "22px", height: "22px", color: "#0277BD" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#1E293B" }}>Add New Teacher</h3>
                  <p style={{ fontSize: "13px", color: "#94A3B8" }}>Create a new staff account</p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ width: "32px", height: "32px", borderRadius: "10px", border: "none", background: "#F1F5F9", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}
              >
                <X style={{ width: "16px", height: "16px" }} />
              </button>
            </div>

            <form onSubmit={handleAddTeacher} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#64748B", marginBottom: "6px" }}>Full Name</label>
                <div style={{ position: "relative" }}>
                   <User style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "#CBD5E1" }} />
                   <input 
                     type="text" 
                     required
                     value={newTeacher.name}
                     onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
                     placeholder="e.g. Sami Khalil"
                     style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: "12px", border: "1px solid #ECEEF4", outline: "none", fontSize: "14px" }}
                   />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#64748B", marginBottom: "6px" }}>Email Address</label>
                <div style={{ position: "relative" }}>
                   <Mail style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "#CBD5E1" }} />
                   <input 
                     type="email" 
                     required
                     value={newTeacher.email}
                     onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
                     placeholder="sami.k@learno.edu"
                     style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: "12px", border: "1px solid #ECEEF4", outline: "none", fontSize: "14px" }}
                   />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#64748B", marginBottom: "6px" }}>Subject / Department</label>
                <div style={{ position: "relative" }}>
                   <GraduationCap style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "#CBD5E1" }} />
                   <input 
                     type="text" 
                     required
                     value={newTeacher.subject}
                     onChange={(e) => setNewTeacher({...newTeacher, subject: e.target.value})}
                     placeholder="Physics & IT"
                     style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: "12px", border: "1px solid #ECEEF4", outline: "none", fontSize: "14px" }}
                   />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ flex: 1, padding: "12px", borderRadius: "12px", border: "1px solid #ECEEF4", background: "#fff", color: "#64748B", fontWeight: 600, fontSize: "14px", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{ flex: 2, padding: "12px", borderRadius: "12px", border: "none", background: "#81D4FA", color: "#fff", fontWeight: 700, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                >
                  Create Account <ArrowRight style={{ width: "16px", height: "16px" }} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
