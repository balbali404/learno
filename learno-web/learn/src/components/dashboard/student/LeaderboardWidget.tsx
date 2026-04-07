import { Crown, Medal, TrendingUp } from "lucide-react";
import { formatNumber } from "./ui/utils";

const leaderboard = [
  { rank: 1, name: "Priya S.", xp: 3860, accent: "text-amber-500" },
  { rank: 2, name: "Noah K.", xp: 3510, accent: "text-slate-500" },
  { rank: 3, name: "Maya R.", xp: 3375, accent: "text-orange-500" },
  { rank: 4, name: "Alex M.", xp: 3240, accent: "text-blue-500", isMe: true },
  { rank: 5, name: "Daniel T.", xp: 3095, accent: "text-gray-400" },
];

function rankIcon(rank: number) {
  if (rank === 1) {
    return <Crown size={14} className="text-amber-500" strokeWidth={2} />;
  }

  if (rank <= 3) {
    return <Medal size={14} className="text-blue-500" strokeWidth={2} />;
  }

  return <span className="text-[11px] font-semibold text-gray-400">#{rank}</span>;
}

export function LeaderboardWidget() {
  const myRow = leaderboard.find((entry) => entry.isMe);

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-50 rounded-lg">
            <Crown size={14} className="text-amber-500" strokeWidth={2} />
          </div>
          <p className="text-sm font-semibold text-gray-800">Leaderboard</p>
        </div>
        <span className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
          This week
        </span>
      </div>

      <div className="space-y-2.5">
        {leaderboard.map((entry) => (
          <div
            key={entry.rank}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
              entry.isMe ? "bg-blue-50 border-blue-100" : "bg-gray-50 border-gray-100"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white border border-gray-100 flex items-center justify-center">
                {rankIcon(entry.rank)}
              </div>
              <div>
                <p className={`text-xs font-semibold ${entry.isMe ? "text-blue-700" : "text-gray-700"}`}>
                  {entry.name}
                </p>
                <p className="text-[10px] text-gray-400">Rank {entry.rank}</p>
              </div>
            </div>
            <span className={`text-xs font-semibold ${entry.isMe ? "text-blue-700" : entry.accent}`}>
              {formatNumber(entry.xp)} XP
            </span>
          </div>
        ))}
      </div>

      {myRow ? (
        <div className="mt-3 flex items-center justify-between bg-green-50 border border-green-100 rounded-lg px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-green-700">
            <TrendingUp size={12} strokeWidth={2} />
            You moved up 2 places this week
          </div>
          <span className="text-[11px] font-semibold text-green-700">Now #{myRow.rank}</span>
        </div>
      ) : null}
    </section>
  );
}
