"use client";

import { Sidebar } from "./Sidebar";
import { Toaster } from "sonner";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div
      className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-6 md:p-8">
          {children}
        </div>
      </main>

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
  );
}
