"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { usePathname } from "next/navigation";

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/admin": { title: "Dashboard", subtitle: "School Administration · Learno Platform" },
  "/admin/students": { title: "Students", subtitle: "248 enrolled students" },
  "/admin/teachers": { title: "Teachers", subtitle: "67 active teachers" },
  "/admin/analytics": { title: "Analytics", subtitle: "Detailed reports & insights" },
  "/admin/alerts": { title: "Alerts", subtitle: "5 unresolved alerts today" },
  "/admin/reports": { title: "Reports", subtitle: "Generated & scheduled reports" },
  "/teacher": { title: "Teacher Portal", subtitle: "Manage your review sessions" },
  "/teacher/classes": { title: "My Classes", subtitle: "Academic workspaces management" },
  "/teacher/students": { title: "Student Roster", subtitle: "Monitor progress and engagement" },
  "/teacher/analytics": { title: "Session Analytics", subtitle: "Teaching performance metrics" },
  "/teacher/history": { title: "Session History", subtitle: "Review past teaching sessions" },
  "/teacher/alerts": { title: "Live Alerts", subtitle: "Real-time classroom insights" },
  "/teacher/reports": { title: "Reports & Analytics", subtitle: "Comprehensive teaching reports" },
  "/teacher/api-docs": { title: "API Documentation", subtitle: "Interactive teacher API reference" },
  "/teacher/settings": { title: "Settings & Preferences", subtitle: "Customize your dashboard" },
  "/guardian": { title: "Guardian Portal", subtitle: "Stay updated on progress" },
};

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const isStudent = pathname.startsWith("/student");

  if (isStudent) {
    return (
      <div className="student-portal min-h-screen">
        {children}
      </div>
    );
  }

  const meta = pageMeta[pathname] || { title: "Dashboard", subtitle: "Learno Platform" };

  return (
    <div
      className="flex min-h-screen"
      style={{ background: "#F7F8FB", fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 p-7 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
