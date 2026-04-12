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
      <div
        className="student-themed relative flex min-h-screen overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 10% 8%, rgba(var(--student-accent-rgb, 111 168 220), var(--student-accent-soft-opacity, 0.14)), transparent 42%), radial-gradient(circle at 92% 4%, rgba(var(--student-primary-rgb, 44 62 80), 0.12), transparent 34%), radial-gradient(circle at 50% 100%, rgba(var(--student-accent-rgb, 111 168 220), 0.05), transparent 40%), var(--color-bg)",
          color: "var(--color-text)",
          fontFamily: "var(--student-font-family, Inter, sans-serif)",
          transition:
            "background-color var(--student-motion-duration, 320ms) var(--student-motion-curve, ease), color var(--student-motion-duration, 320ms) var(--student-motion-curve, ease)",
        }}
      >
        <FloatingParticles />
        <Sidebar />

        <div className="hidden md:block" style={{ width: "var(--student-sidebar-width, 240px)" }} />

        <main
          className="relative z-10 flex-1"
          style={{
            filter: "var(--student-dashboard-filter, none)",
            fontSize: "calc(1rem * var(--student-font-scale, 1))",
            transition:
              "filter var(--student-motion-duration, 320ms) var(--student-motion-curve, ease), font-size var(--student-motion-duration, 320ms) var(--student-motion-curve, ease)",
          }}
        >
          <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
        </main>

        <FloatingActionButton />

        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "0.75rem",
              fontFamily: "var(--student-font-family, Inter, sans-serif)",
              fontWeight: 600,
            },
          }}
        />
      </div>
    </StudentDashboardProvider>
  );
}
