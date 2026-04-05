"use client";

import { useState } from "react";
import { Plus, MoreHorizontal, ChevronRight, Loader2, Trash2, X } from "lucide-react";
import { useTeachers } from "@/hooks/useAdminData";

const avatarBgs = ["#E1F5FE", "#F5F3FF", "#FFFBEB", "#F0FDF9", "#FFF1F2", "#EFF6FF"];
const avatarColors = ["#81D4FA", "#8B5CF6", "#F59E0B", "#14B8A6", "#F43F5E", "#3B82F6"];

const statusConfig: Record<string, { dot: string; text: string; bg: string; label: string }> = {
  active: { dot: "#22C55E", text: "#16A34A", bg: "#F0FDF4", label: "Active" },
  away: { dot: "#F59E0B", text: "#D97706", bg: "#FFFBEB", label: "Away" },
  inactive: { dot: "#CBD5E1", text: "#64748B", bg: "#F8FAFC", label: "Offline" },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hrs ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

export function TeachersTable() {
  const { teachers, isLoading, error, createTeacher, deleteTeacher } = useTeachers();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ fullName: "", email: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await createTeacher(newTeacher);
      setCreatedPassword(response.generatedPassword);
      setNewTeacher({ fullName: "", email: "" });
    } catch (err) {
      console.error("Failed to create teacher:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (confirm("Are you sure you want to remove this teacher?")) {
      try {
        await deleteTeacher(id);
      } catch (err) {
        console.error("Failed to delete teacher:", err);
      }
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setCreatedPassword(null);
    setNewTeacher({ fullName: "", email: "" });
  };

  if (isLoading) {
    return (
      <div style={{ background: "#fff", borderRadius: "16px", padding: "40px", border: "1px solid #ECEEF4", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: "#fff", borderRadius: "16px", padding: "40px", border: "1px solid #FEE2E2", textAlign: "center" }}>
        <p className="text-red-500">Failed to load teachers</p>
      </div>
    );
  }

  return (
    <>
      <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid #ECEEF4" }}>
        {/* Header */}
        <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
          <div>
            <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155" }}>
              Teacher Accounts
            </h3>
            <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>
              {teachers.length} teachers in your school
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 500, color: "#0277BD", background: "transparent", border: "none", cursor: "pointer", padding: "6px 12px", borderRadius: "8px" }}
            >
              See full list
              <ChevronRight style={{ width: "14px", height: "14px" }} />
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                display: "flex", alignItems: "center", gap: "8px", color: "#fff", padding: "8px 14px",
                borderRadius: "12px", fontSize: "13px", fontWeight: 600, background: "#81D4FA", border: "none", cursor: "pointer",
              }}
            >
              <Plus style={{ width: "14px", height: "14px" }} />
              Add Teacher
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#FAFBFC" }}>
                {["Name", "Email", "Status", "Created", ""].map((h) => (
                  <th
                    key={h}
                    style={{ textAlign: "left", padding: "12px 20px", fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>
                    No teachers found. Add your first teacher to get started.
                  </td>
                </tr>
              ) : (
                teachers.slice(0, 6).map((teacher, i) => {
                  const status = statusConfig["active"]; // Default to active since API doesn't provide status
                  return (
                    <tr key={teacher.id} style={{ borderTop: "1px solid #F4F5F8" }}>
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div
                            style={{
                              width: "32px", height: "32px", borderRadius: "50%",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              background: avatarBgs[i % avatarBgs.length], flexShrink: 0,
                            }}
                          >
                            {teacher.profile?.avatarUrl ? (
                              <img src={teacher.profile.avatarUrl} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                            ) : (
                              <span style={{ fontSize: "11px", fontWeight: 700, color: avatarColors[i % avatarColors.length] }}>
                                {getInitials(teacher.fullName)}
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>
                            {teacher.fullName}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{ fontSize: "13px", color: "#64748b" }}>{teacher.email}</span>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <div
                          style={{
                            display: "inline-flex", alignItems: "center", gap: "6px",
                            padding: "4px 10px", borderRadius: "9999px", background: status.bg,
                          }}
                        >
                          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: status.dot }} />
                          <span style={{ fontSize: "12px", fontWeight: 600, color: status.text }}>
                            {status.label}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{ fontSize: "13px", color: "#94a3b8" }}>
                          {getRelativeTime(teacher.createdAt)}
                        </span>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <button
                          onClick={() => handleDeleteTeacher(teacher.id)}
                          style={{ width: "28px", height: "28px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: "transparent", cursor: "pointer" }}
                          title="Remove teacher"
                        >
                          <Trash2 style={{ width: "15px", height: "15px", color: "#94a3b8" }} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Teacher Modal */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "400px", position: "relative" }}>
            <button
              onClick={closeModal}
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", border: "none", cursor: "pointer" }}
            >
              <X style={{ width: "20px", height: "20px", color: "#94a3b8" }} />
            </button>

            {createdPassword ? (
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#334155", marginBottom: "16px" }}>
                  Teacher Created!
                </h3>
                <div style={{ background: "#F0FDF4", padding: "16px", borderRadius: "12px", marginBottom: "16px" }}>
                  <p style={{ fontSize: "14px", color: "#16A34A", marginBottom: "8px" }}>
                    Generated Password:
                  </p>
                  <p style={{ fontSize: "18px", fontWeight: 700, color: "#166534", fontFamily: "monospace" }}>
                    {createdPassword}
                  </p>
                </div>
                <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "16px" }}>
                  Please save this password. The teacher will need it to log in.
                </p>
                <button
                  onClick={closeModal}
                  style={{ width: "100%", padding: "12px", background: "#81D4FA", color: "#fff", borderRadius: "12px", fontWeight: 600, border: "none", cursor: "pointer" }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddTeacher}>
                <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#334155", marginBottom: "16px" }}>
                  Add New Teacher
                </h3>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#64748b", marginBottom: "6px" }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newTeacher.fullName}
                    onChange={(e) => setNewTeacher((prev) => ({ ...prev, fullName: e.target.value }))}
                    required
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #E2E8F0", borderRadius: "10px", fontSize: "14px" }}
                    placeholder="Dr. Jane Smith"
                  />
                </div>
                <div style={{ marginBottom: "24px" }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#64748b", marginBottom: "6px" }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={newTeacher.email}
                    onChange={(e) => setNewTeacher((prev) => ({ ...prev, email: e.target.value }))}
                    required
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #E2E8F0", borderRadius: "10px", fontSize: "14px" }}
                    placeholder="jane.smith@school.edu"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: "100%", padding: "12px", background: isSubmitting ? "#CBD5E1" : "#81D4FA",
                    color: "#fff", borderRadius: "12px", fontWeight: 600, border: "none", cursor: isSubmitting ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  }}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? "Creating..." : "Create Teacher"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
