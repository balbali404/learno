"use client";

import React from "react";
import { Search, Bell, ChevronDown, Calendar, LayoutGrid } from "lucide-react";
import { usePathname } from "next/navigation";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const ROLE_USER_CONFIG = {
  admin: {
    name: "Sarah Admin",
    role: "School Administrator",
    avatar: "SA",
    color: "#0277BD",
  },
  teacher: {
    name: "Ahmed Teacher",
    role: "Math · Class 4A",
    avatar: "AH",
    color: "#54C3EF",
  },
};

export function Header({ title, subtitle }: HeaderProps) {
  const pathname = usePathname() || "";
  const role: 'admin' | 'teacher' = pathname.startsWith("/teacher") ? "teacher" : "admin";
  const user = ROLE_USER_CONFIG[role];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex items-center justify-between">
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-0.5">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            {title}
          </h1>
          {role === 'teacher' && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#54C3EF]/10 border border-[#54C3EF]/20 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#54C3EF] animate-pulse" />
              <span className="text-[10px] font-bold text-[#54C3EF] uppercase tracking-wider">Live Session</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={12} className="text-slate-400" />
          <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">
            {subtitle || "Friday, April 3, 2026"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="relative group hidden lg:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
          <input
            type="text"
            placeholder="Search resources, students..."
            className="pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-medium text-slate-600 w-64 focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] focus:bg-white transition-all shadow-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Layout Grid */}
          <button className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-100 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all shadow-sm">
            <LayoutGrid size={18} />
          </button>

          {/* Notifications */}
          <button className="relative w-10 h-10 rounded-xl flex items-center justify-center border border-slate-100 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all shadow-sm group">
            <Bell size={18} className="group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center shadow-sm">
              <span className="text-[10px] font-bold text-white">
                {role === 'admin' ? 5 : 3}
              </span>
            </span>
          </button>

          {/* Vertical Separator */}
          <div className="w-px h-8 bg-slate-100 mx-1" />

          {/* User Profile */}
          <button className="flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-105 transition-transform"
              style={{ background: `linear-gradient(135deg, ${user.color}, #54C3EF)` }}
            >
              {user.avatar}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-slate-700 leading-none mb-1 group-hover:text-slate-900 transition-colors">
                {user.name}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                {user.role}
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
          </button>
        </div>
      </div>
    </header>
  );
}