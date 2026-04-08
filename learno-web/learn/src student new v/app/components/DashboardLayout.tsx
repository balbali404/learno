import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";
import { FloatingParticles } from "./FloatingParticles";
import { FloatingActionButton } from "./FloatingActionButton";

export function DashboardLayout() {
  return (
    <div
      className="min-h-screen flex relative overflow-hidden"
      style={{ background: "#FFFFFF" }}
    >
      <FloatingParticles />
      <Sidebar />
      <main className="flex-1 overflow-y-auto" style={{ marginLeft: 0 }}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
      <FloatingActionButton />
    </div>
  );
}
