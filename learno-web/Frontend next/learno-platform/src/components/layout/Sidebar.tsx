"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BarChart3,
  Bell,
  FileText,
  LogOut,
  BookOpen,
  History,
  Settings,
  ChevronRight,
  Code,
} from "lucide-react";

const ROLE_CONFIG = {
  admin: {
    label: "School Admin",
    portal: "Admin Portal",
    basePath: "/admin",
    color: "#0277BD",
    bgActive: "#E1F5FE",
    badgeBg: "#81D4FA",
    badgeText: "#0D47A1",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", to: "/admin" },
      { icon: Users, label: "Students", to: "/admin/students", badge: "248" },
      { icon: GraduationCap, label: "Teachers", to: "/admin/teachers" },
      { icon: BarChart3, label: "Analytics", to: "/admin/analytics" },
      { icon: Bell, label: "Alerts", to: "/admin/alerts", badge: "5" },
      { icon: FileText, label: "Reports", to: "/admin/reports" },
    ],
  },
  teacher: {
    label: "Teacher Portal",
    portal: "Teacher Workspace",
    basePath: "/teacher",
    color: "#54C3EF",
    bgActive: "rgba(84, 195, 239, 0.12)",
    badgeBg: "rgba(84, 195, 239, 0.2)",
    badgeText: "#0ea5e9",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", to: "/teacher" },
      { icon: BookOpen, label: "My Classes", to: "/teacher/classes" },
      { icon: Users, label: "Students", to: "/teacher/students" },
      { icon: BarChart3, label: "Session Analytics", to: "/teacher/analytics" },
      { icon: History, label: "Lesson History", to: "/teacher/history" },
      { icon: Bell, label: "Alerts", to: "/teacher/alerts", badge: "3" },
      { icon: FileText, label: "Reports", to: "/teacher/reports" },
      { icon: Code, label: "API Docs", to: "/teacher/api-docs" },
      { icon: Settings, label: "Settings", to: "/teacher/settings" },
    ],
  },
};

export function Sidebar() {
  const pathname = usePathname() || "";
  
  // Determine role based on path
  const role: 'admin' | 'teacher' = pathname.startsWith("/teacher") ? "teacher" : "admin";
  const config = ROLE_CONFIG[role];

  if (pathname.startsWith("/student") || pathname.startsWith("/guardian")) return null;

  return (
    <aside
      className="animate-slide-left shadow-xl"
      style={{
        width: "260px",
        height: "100vh",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        borderRight: "1px solid #ECEEF4",
        position: "relative",
        zIndex: 20,
      }}
    >
      {/* Logo Section */}
      <div style={{ padding: "24px 20px", display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid #F1F5F9" }}>
        <div style={{ 
          width: "40px", 
          height: "40px", 
          borderRadius: "12px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          background: `linear-gradient(135deg, ${config.color}, #2BB5E8)`,
          boxShadow: "0 4px 12px rgba(84, 195, 239, 0.25)"
        }}>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: "1.2rem" }}>L</span>
        </div>
        <div>
          <span style={{ fontWeight: 700, fontSize: "1.15rem", letterSpacing: "-0.5px", color: "#1e293b" }}>
            Learno
          </span>
          <p style={{ fontSize: "11px", fontWeight: 600, color: config.color, marginTop: "-1px" }}>{config.label}</p>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "20px 14px", overflowY: "auto" }}>
        <p style={{ 
          fontSize: "10px", 
          fontWeight: 700, 
          letterSpacing: "0.1em", 
          textTransform: "uppercase", 
          color: "#94a3b8", 
          padding: "0 12px", 
          marginBottom: "14px" 
        }}>
          Main Menu
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {config.items.map(({ icon: Icon, label, to, badge }, idx) => {
            const isActive = pathname === to || (to !== config.basePath && pathname.startsWith(to));
            return (
              <Link
                key={label}
                href={to}
                className={`hover-lift delay-${idx + 1} group`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 14px",
                  borderRadius: "14px",
                  textDecoration: "none",
                  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: isActive ? config.bgActive : "transparent",
                  color: isActive ? "#334155" : "#64748b",
                  border: isActive ? `1px solid ${config.badgeBg}` : "1px solid transparent",
                }}
              >
                <Icon
                  style={{
                    width: "19px",
                    height: "19px",
                    flexShrink: 0,
                    color: isActive ? config.color : "#94a3b8",
                  }}
                  className="group-hover:scale-110 transition-transform"
                />
                <span style={{ flex: 1, textAlign: "left", fontSize: "13.5px", fontWeight: isActive ? 600 : 500 }}>
                  {label}
                </span>
                {badge && (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "10px",
                      background: isActive ? config.color : "#F1F5F9",
                      color: isActive ? "#fff" : "#64748B",
                    }}
                  >
                    {badge}
                  </span>
                )}
                {isActive && (
                  <ChevronRight size={14} style={{ color: config.color, opacity: 0.6 }} />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Section */}
      <div style={{ padding: "0 14px 24px 14px", borderTop: "1px solid #F1F5F9", paddingTop: "16px" }}>
        <Link
          href="/login"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "11px 14px",
            borderRadius: "14px",
            textDecoration: "none",
            color: "#64748b",
          }}
          className="hover:bg-slate-50 transition-colors"
        >
          <LogOut style={{ width: "19px", height: "19px" }} />
          <span style={{ fontSize: "13.5px", fontWeight: 600 }}>Log out</span>
        </Link>

        {/* User profile */}
        <div style={{ 
          marginTop: "16px", 
          padding: "12px", 
          borderRadius: "16px", 
          background: "#f8fafc", 
          display: "flex", 
          alignItems: "center", 
          gap: "12px",
          border: "1px solid #F1F5F9"
        }}>
          <div style={{ 
            width: "36px", 
            height: "36px", 
            borderRadius: "12px", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            background: `linear-gradient(135deg, ${config.color}, #54C3EF)`, 
            flexShrink: 0,
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
          }}>
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#fff" }}>
              {role === 'admin' ? 'SA' : 'AH'}
            </span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: "13.5px", fontWeight: 700, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {role === 'admin' ? 'Sarah Admin' : 'Ahmed Teacher'}
            </p>
            <p style={{ fontSize: "11px", fontWeight: 500, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {role === 'admin' ? 'School Admin' : 'Math · Class 4A'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}