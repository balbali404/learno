"use client";

import { CheckCircle } from "lucide-react";

export function ActiveTask({ focusMode, taskTitle }: { focusMode: boolean; taskTitle: string }) {
  return (
    <div className={`glass-card p-8 rounded-2xl ${focusMode ? 'md:col-span-1 bg-slate-800 border-slate-700 text-white' : 'md:col-span-2 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-indigo-950 text-slate-800'}`}>
      <h2 className={`font-bold uppercase tracking-widest mb-4 ${focusMode ? 'text-yellow-500' : 'text-indigo-500'}`}>Current Task</h2>
      <div className="text-2xl font-bold mb-4">Review: {taskTitle}</div>
      <p className={`mb-6 ${focusMode ? 'text-slate-300 text-lg leading-relaxed' : 'text-slate-600 dark:text-slate-400'}`}>
        Here is the teacher-approved summary of your last class. Take your time reading through it.
      </p>
      <button className={`w-full py-4 rounded-xl font-bold text-lg transition-transform hover:scale-[1.02] ${focusMode ? 'bg-yellow-500 text-slate-900' : 'bg-indigo-600 text-white shadow-xl'}`}>
        Start Review Session →
      </button>
    </div>
  );
}

export function FocusScore({ score }: { score: number }) {
  return (
    <div className="glass-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex items-center justify-between">
      <div>
        <h3 className="font-bold text-slate-700 dark:text-slate-300">My Focus Score</h3>
        <p className="text-2xl font-black text-emerald-500 mt-1">{score}%</p>
      </div>
      <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
        <CheckCircle className="w-6 h-6" />
      </div>
    </div>
  );
}
