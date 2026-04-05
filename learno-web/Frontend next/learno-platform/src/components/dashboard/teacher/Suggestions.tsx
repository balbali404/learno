"use client";

import React from "react";
import { Zap, ChevronRight, Lightbulb } from "lucide-react";

const suggestions = [
  { id: 1, text: 'Try a short 2-minute movement break',          icon: '🧘' },
  { id: 2, text: 'Ask an open question to re-engage the class',  icon: '💬' },
  { id: 3, text: 'Switch to an interactive activity',            icon: '🎯' },
];

export function Suggestions() {
  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={15} className="text-[#54C3EF]" />
        <div>
          <h2 className="font-semibold text-slate-800">Suggestions</h2>
          <p className="text-slate-400 text-xs mt-0.5">AI-powered guidance</p>
        </div>
      </div>
      
      <div className="space-y-2 flex-1 overflow-y-auto">
        {suggestions.map(s => (
          <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-50 hover:border-slate-200 hover:bg-slate-50 transition-all cursor-pointer group">
            <span className="text-lg leading-none flex-shrink-0">{s.icon}</span>
            <p className="text-sm text-slate-600 flex-1 leading-snug font-medium group-hover:text-slate-800">{s.text}</p>
            <ChevronRight size={13} className="text-slate-300 group-hover:text-[#54C3EF] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex items-center gap-2 bg-[#54C3EF]/5 rounded-lg px-3 py-2.5 border border-[#54C3EF]/10">
        <Lightbulb size={13} className="text-[#54C3EF] flex-shrink-0" />
        <p className="text-[11px] text-[#54C3EF] font-medium leading-relaxed">Engagement is 15% higher during interactive segments.</p>
      </div>
    </div>
  );
}
