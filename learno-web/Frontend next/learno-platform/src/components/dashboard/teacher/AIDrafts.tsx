"use client";

import { Sparkles } from "lucide-react";

interface AIDraftsProps {
  drafts: any[];
}

export function AIDrafts({ drafts }: AIDraftsProps) {
  return (
    <div className="glass-card p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <span className="text-purple-500 mr-2">✨</span> Learno AI Summaries
      </h2>
      <p className="text-sm text-slate-500 mb-4">Pending drafts auto-generated from your previous classes.</p>
      <div className="p-4 border border-indigo-100 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl">
        <div className="flex justify-between items-center mb-2">
          <strong className="text-indigo-800 dark:text-indigo-300">Grade 4B - Science</strong>
          <span className="text-xs bg-indigo-200 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">Draft</span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
          "The class explored the water cycle... (Audio analysis noted 2 mins of confusion during condensation explanation)."
        </p>
        <div className="flex gap-2">
          <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-2 rounded-lg transition-colors">
            Review & Approve
          </button>
        </div>
      </div>
    </div>
  );
}
