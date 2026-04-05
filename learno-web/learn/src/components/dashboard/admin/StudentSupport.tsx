import { Heart, Activity, Clipboard, ChevronRight, User } from "lucide-react";

const needsAttention = [
  { name: "Amir K.", class: "4B", flag: "Sustained low attention", flagBg: "#FFFBEB", flagColor: "#D97706", avatarBg: "#FFFBEB", avatarColor: "#F59E0B", avatar: "AK" },
  { name: "Leila M.", class: "3A", flag: "Sensory sensitivity noted", flagBg: "#F5F3FF", flagColor: "#7C3AED", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6", avatar: "LM" },
  { name: "Rami S.", class: "5C", flag: "Engagement below 50%", flagBg: "#FFF1F2", flagColor: "#E11D48", avatarBg: "#FFF1F2", avatarColor: "#F43F5E", avatar: "RS" },
  { name: "Yasmine T.", class: "2D", flag: "Frequent distraction flags", flagBg: "#EFF6FF", flagColor: "#2563EB", avatarBg: "#EFF6FF", avatarColor: "#3B82F6", avatar: "YT" },
];

const behavioralPatterns = [
  { label: "Peak distraction window", value: "10:30 – 11:00 AM", icon: "⏰" },
  { label: "Highest engagement day", value: "Friday", icon: "📈" },
  { label: "Avg. attention span", value: "22 min", icon: "🧠" },
  { label: "Noise-linked drops", value: "3 events today", icon: "🔊" },
];

const interventions = [
  { student: "Amir K.", type: "Focus Mode activated", status: "active", date: "Today" },
  { student: "Leila M.", type: "Specialist referral", status: "pending", date: "Yesterday" },
  { student: "Rami S.", type: "Engagement review", status: "done", date: "Mar 22" },
];

const statusStyle: Record<string, { bg: string; color: string }> = {
  active: { bg: "#F0FDF9", color: "#0D9488" },
  pending: { bg: "#FFFBEB", color: "#D97706" },
  done: { bg: "#F8FAFC", color: "#64748B" },
};

export function StudentSupport() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Students needing attention */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FFFBEB" }}>
              <Heart style={{ width: "15px", height: "15px", color: "#F59E0B" }} />
            </div>
            <div>
              <p className="text-slate-700" style={{ fontSize: "13.5px", fontWeight: 600 }}>Needs Attention</p>
              <p className="text-slate-400" style={{ fontSize: "12px" }}>4 students flagged</p>
            </div>
          </div>
          <button
            className="cursor-pointer px-2 py-1 rounded-lg transition-colors"
            style={{ fontSize: "12px", fontWeight: 600, color: "#0277BD" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#01579B";
              e.currentTarget.style.background = "#E1F5FE";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#0277BD";
              e.currentTarget.style.background = "transparent";
            }}
          >
            + New
          </button>
        </div>
        <div>
          {needsAttention.map((s) => (
            <div
              key={s.name}
              className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50/50 transition-colors"
              style={{ borderTop: "1px solid #F4F5F8" }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: s.avatarBg }}
              >
                <span style={{ fontSize: "11px", fontWeight: 700, color: s.avatarColor }}>{s.avatar}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{s.name}</p>
                <p className="text-slate-400" style={{ fontSize: "12px" }}>Class {s.class}</p>
              </div>
              <span
                className="rounded-full px-2 py-0.5 max-w-[90px] truncate text-right"
                style={{ fontSize: "10.5px", fontWeight: 500, background: s.flagBg, color: s.flagColor }}
              >
                {s.flag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Behavioral Patterns */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        <div className="px-5 py-4 flex items-center gap-2.5" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#F5F3FF" }}>
            <Activity style={{ width: "15px", height: "15px", color: "#8B5CF6" }} />
          </div>
          <div>
            <p className="text-slate-700" style={{ fontSize: "13.5px", fontWeight: 600 }}>Behavioral Patterns</p>
            <p className="text-slate-400" style={{ fontSize: "12px" }}>AI-detected insights</p>
          </div>
        </div>
        <div className="px-5 py-4 space-y-2.5">
          {behavioralPatterns.map((p) => (
            <div
              key={p.label}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors"
              style={{ background: "#F8F9FB" }}
            >
              <span style={{ fontSize: "15px" }}>{p.icon}</span>
              <div className="flex-1">
                <p className="text-slate-400" style={{ fontSize: "11.5px" }}>{p.label}</p>
                <p className="text-slate-700 mt-0.5" style={{ fontSize: "13px", fontWeight: 600 }}>{p.value}</p>
              </div>
            </div>
          ))}

          <div
            className="mt-3 p-3 rounded-xl"
            style={{ background: "#F0FDF9", border: "1px solid #CCFBF1" }}
          >
            <p className="text-teal-700" style={{ fontSize: "12px", fontWeight: 600 }}>💡 Insight</p>
            <p className="text-teal-600 mt-1" style={{ fontSize: "12px", lineHeight: 1.5 }}>
              Environmental noise correlates with 68% of attention drops this week.
            </p>
          </div>
        </div>
      </div>

      {/* Intervention Tracking */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#F0FDF9" }}>
              <Clipboard style={{ width: "15px", height: "15px", color: "#14B8A6" }} />
            </div>
            <div>
              <p className="text-slate-700" style={{ fontSize: "13.5px", fontWeight: 600 }}>Intervention Tracking</p>
              <p className="text-slate-400" style={{ fontSize: "12px" }}>3 active cases</p>
            </div>
          </div>
          <button
            className="text-indigo-500 cursor-pointer hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
            style={{ fontSize: "12px", fontWeight: 600 }}
          >
            + New
          </button>
        </div>

        <div>
          {interventions.map((item) => {
            const s = statusStyle[item.status];
            return (
              <div
                key={item.student}
                className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors"
                style={{ borderTop: "1px solid #F4F5F8" }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <User className="text-slate-400" style={{ width: "13px", height: "13px" }} />
                    <span className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{item.student}</span>
                  </div>
                  <span className="text-slate-400" style={{ fontSize: "12px" }}>{item.date}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-slate-500" style={{ fontSize: "12px" }}>{item.type}</p>
                  <span
                    className="rounded-full px-2 py-0.5"
                    style={{ fontSize: "11px", fontWeight: 600, background: s.bg, color: s.color }}
                  >
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5" style={{ borderTop: "1px solid #ECEEF4", background: "#FAFBFC" }}>
          <button
            className="w-full flex items-center justify-center gap-2 cursor-pointer transition-colors"
            style={{ fontSize: "13px", fontWeight: 600, color: "#0277BD" }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#01579B"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#0277BD"}
          >
            View all interventions
            <ChevronRight style={{ width: "14px", height: "14px" }} />
          </button>
        </div>
      </div>
    </div>
  );
}