"use client";

import { BarChart2 } from "lucide-react";

export function CognitiveInsights({ engagement, ratio }: { engagement: number; ratio: string }) {
  return (
    <div className="glass-card p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <BarChart2 className="w-5 h-5 text-emerald-500 mr-2" />
        Cognitive Insights
      </h2>
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1 font-semibold">
            <span>Class Average Engagement</span>
            <span className="text-emerald-600">{engagement}%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${engagement}%` }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1 font-semibold">
            <span>Teacher-to-Student Talk Ratio</span>
            <span className="text-blue-600">{ratio}</span>
          </div>
          <div className="w-full bg-blue-200 dark:bg-blue-900 rounded-full h-2 flex overflow-hidden">
            <div className="bg-blue-500 h-2" style={{ width: '60%' }}></div>
            <div className="bg-sky-400 h-2" style={{ width: '40%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
