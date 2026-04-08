import { useState } from "react";
import { NavLink } from "react-router";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Star,
  Zap,
} from "lucide-react";

const streakDays = ["M", "T", "W", "T", "F", "S", "S"];

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/lessons", icon: BookOpen, label: "My Lessons" },
  { to: "/progress", icon: TrendingUp, label: "Progress" },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className="relative flex flex-col h-screen sticky top-0 transition-all duration-300 shrink-0"
      style={{
        width: collapsed ? 70 : 240,
        background: "linear-gradient(180deg, #EAF4FB 0%, #D6EAF8 100%)",
        borderRight: "1px solid #C2DFF5",
      }}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all"
        style={{ background: "#FFFFFF", border: "1px solid #C2DFF5", color: "#51B8B8" }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: "1px solid #C2DFF5" }}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
        >
          <Star size={18} fill="white" color="white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight" style={{ color: "#2F3A4A" }}>
            Learno
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 flex flex-col gap-1 mt-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                isActive ? "shadow-sm" : "hover:opacity-80"
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? "#FFFFFF" : "transparent",
              color: isActive ? "#51B8B8" : "#2F3A4A",
              fontWeight: isActive ? 600 : 400,
            })}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* XP Card */}
      {!collapsed && (
        <div className="px-3 pb-3">
          {/* Streak Card — white background */}
          <div
            className="rounded-xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-base">🔥</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>
                  5-day streak!
                </p>
                <p className="text-xs" style={{ color: "#51B8B8" }}>
                  Keep it up 🚀
                </p>
              </div>
            </div>
            <div className="flex gap-1">
              {streakDays.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full h-1.5 rounded-full"
                    style={{ background: i < 5 ? "#51B8B8" : "#D6EAF8" }}
                  />
                  <span
                    className="text-[9px] font-medium"
                    style={{ color: i < 5 ? "#51B8B8" : "#C2DFF5" }}
                  >
                    {day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* XP Bar */}
          <div
            className="rounded-xl p-4 mt-2"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Zap size={14} style={{ color: "#51B8B8" }} />
                <span className="text-xs font-semibold" style={{ color: "#2F3A4A" }}>
                  Level 7
                </span>
              </div>
              <span className="text-xs" style={{ color: "#51B8B8" }}>
                340 / 500 XP
              </span>
            </div>
            <div
              className="w-full rounded-full h-2"
              style={{ background: "#D6EAF8" }}
            >
              <div
                className="h-2 rounded-full transition-all"
                style={{
                  width: "68%",
                  background: "linear-gradient(90deg, #51B8B8, #A7C7E7)",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        className="p-3 flex flex-col gap-1"
        style={{ borderTop: "1px solid #C2DFF5" }}
      >
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-xl w-full text-left transition-opacity ${
              isActive ? "shadow-sm" : "hover:opacity-80"
            }`
          }
          style={({ isActive }) => ({
            background: isActive ? "#FFFFFF" : "transparent",
            color: isActive ? "#51B8B8" : "#2F3A4A",
            fontWeight: isActive ? 600 : 400,
            textDecoration: "none",
          })}
        >
          {({ isActive }) => (
            <>
              <Settings size={18} className="shrink-0" color={isActive ? "#51B8B8" : "#2F3A4A"} />
              {!collapsed && <span className="text-sm">Settings</span>}
            </>
          )}
        </NavLink>
        <button
          className="flex items-center gap-3 px-3 py-2 rounded-xl w-full text-left transition-opacity hover:opacity-70"
          style={{ color: "#000000" }}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span className="text-sm text-[#010d0d]">Log out</span>}
        </button>
      </div>
    </aside>
  );
}