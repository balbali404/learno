"use client";

import { Toaster } from "sonner";
import { StudentDashboardProvider } from "./StudentContext";
import { FloatingActionButton } from "./FloatingActionButton";
import { FloatingParticles } from "./FloatingParticles";
import { Sidebar } from "./Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <StudentDashboardProvider>
      <div className="relative flex min-h-screen" style={{ background: "#FFFFFF" }}>
        <FloatingParticles />
        <Sidebar />

        <div className="hidden md:block" style={{ width: "var(--student-sidebar-width, 240px)" }} />

        <main className="relative z-10 flex-1">
          <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
        </main>

        <FloatingActionButton />

        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "0.75rem",
              fontFamily: "Inter, sans-serif",
              fontWeight: 600,
            },
          }}
        />
      </div>
    </StudentDashboardProvider>
  );
}
