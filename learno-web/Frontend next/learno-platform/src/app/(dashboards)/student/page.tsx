"use client";

import { useState } from "react";
import { useStudentDashboard, useAchievements } from "@/hooks/useStudentData";
import { useAuth } from "@/contexts/AuthContext";
import {
  Trophy, BookOpen, Flame, Star, ChevronRight, Loader2, Zap, Target, Clock, CheckCircle
} from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error } = useStudentDashboard();
  const { achievements, newAchievements } = useAchievements();
  const [focusMode, setFocusMode] = useState(false);

  const studentName = user?.fullName?.split(' ')[0] || 'Student';

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <p className="text-slate-400 text-sm">Loading your space...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load dashboard</p>
      </div>
    );
  }

  const xp = data?.xp;
  const recentProgress = data?.recentProgress || [];
  const availableLessons = data?.availableLessonsCount || 0;

  // Calculate level progress percentage
  const xpForNextLevel = (xp?.level || 1) * 500;
  const currentLevelXp = xp?.totalXP ? xp.totalXP % 500 : 0;
  const levelProgress = (currentLevelXp / 500) * 100;

  return (
    <div className={`transition-all duration-700 ease-in-out min-h-[80vh] rounded-3xl ${focusMode ? 'bg-slate-900 text-white p-8 scale-[1.02] shadow-2xl z-50 relative' : 'bg-transparent text-slate-800'}`}>

      {/* Header */}
      <header className={`flex justify-between items-center mb-8 ${focusMode ? 'border-b border-slate-700 pb-4' : ''}`}>
        <div>
          <h1 className={`text-3xl font-bold ${focusMode ? 'text-white' : 'text-slate-800'}`}>
            Welcome back, {studentName}! 🎓
          </h1>
          {!focusMode && <p className="text-slate-500 mt-1">Continue your learning journey</p>}
        </div>
        <button
          onClick={() => setFocusMode(!focusMode)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-full font-bold transition-all ${focusMode ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-900' : 'bg-slate-800 hover:bg-slate-700 text-white shadow-lg'}`}
        >
          <Zap className="w-5 h-5" />
          <span>{focusMode ? 'Exit Focus Mode' : 'Focus Mode'}</span>
        </button>
      </header>

      {/* XP & Level Banner */}
      {!focusMode && xp && (
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-6 mb-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
                <span className="text-4xl font-black">{xp.level}</span>
              </div>
              <div>
                <p className="text-white/70 text-xs font-bold uppercase tracking-wider">Current Level</p>
                <p className="text-2xl font-bold mt-1">Level {xp.level} Explorer</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="w-48 h-2 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                      style={{ width: `${levelProgress}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-white/80">
                    {currentLevelXp} / 500 XP
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <p className="text-3xl font-black">{xp.totalXP.toLocaleString()}</p>
                <p className="text-white/70 text-xs font-medium uppercase tracking-wider mt-1">Total XP</p>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <Flame className="w-6 h-6 text-orange-400" />
                  <p className="text-3xl font-black">{xp.currentStreak}</p>
                </div>
                <p className="text-white/70 text-xs font-medium uppercase tracking-wider mt-1">Day Streak</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className={`grid gap-6 ${focusMode ? 'grid-cols-1 max-w-3xl mx-auto mt-8' : 'grid-cols-1 lg:grid-cols-3'}`}>

        {/* Continue Learning Section */}
        <div className={`${focusMode ? '' : 'lg:col-span-2'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-lg font-bold ${focusMode ? 'text-white' : 'text-slate-800'}`}>
              Continue Learning
            </h2>
            {!focusMode && (
              <button className="text-sm font-medium text-indigo-500 flex items-center gap-1 hover:underline">
                View all <ChevronRight size={16} />
              </button>
            )}
          </div>

          {recentProgress.length === 0 ? (
            <div className={`p-8 rounded-2xl text-center ${focusMode ? 'bg-slate-800' : 'bg-white border border-slate-100'}`}>
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <h3 className={`font-bold mb-2 ${focusMode ? 'text-white' : 'text-slate-700'}`}>No lessons in progress</h3>
              <p className={`text-sm ${focusMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Start a lesson to track your progress
              </p>
              <button className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">
                Browse Lessons
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentProgress.slice(0, focusMode ? 1 : 3).map((progress) => (
                <div
                  key={progress.id}
                  className={`p-5 rounded-2xl transition-transform hover:scale-[1.01] cursor-pointer ${
                    focusMode
                      ? 'bg-slate-800 border border-slate-700'
                      : 'bg-white border border-slate-100 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className={`font-bold ${focusMode ? 'text-white' : 'text-slate-800'}`}>
                        {progress.lesson?.title}
                      </h3>
                      <p className={`text-sm ${focusMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {progress.lesson?.subject?.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className={`font-bold ${focusMode ? 'text-white' : 'text-slate-700'}`}>
                        {progress.xpEarned} / {progress.lesson?.totalXP} XP
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className={focusMode ? 'text-slate-400' : 'text-slate-500'}>Progress</span>
                      <span className={`font-bold ${focusMode ? 'text-white' : 'text-slate-700'}`}>
                        {progress.progressPercent}%
                      </span>
                    </div>
                    <div className={`h-2 rounded-full overflow-hidden ${focusMode ? 'bg-slate-700' : 'bg-slate-100'}`}>
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                        style={{ width: `${progress.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm">
                      <span className={`flex items-center gap-1 ${focusMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        <BookOpen size={14} />
                        {progress.chaptersCompleted} / {progress.lesson?.chapters?.length || 0} chapters
                      </span>
                      {progress.timeSpentMin && (
                        <span className={`flex items-center gap-1 ${focusMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          <Clock size={14} />
                          {progress.timeSpentMin} min
                        </span>
                      )}
                    </div>
                    <button className={`px-4 py-2 rounded-xl font-bold text-sm transition-colors ${
                      focusMode
                        ? 'bg-yellow-500 text-slate-900 hover:bg-yellow-400'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}>
                      {progress.isCompleted ? 'Review' : 'Continue'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar (Hidden in Focus Mode) */}
        {!focusMode && (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-indigo-500" />
                    </div>
                    <span className="font-medium text-slate-600">Available Lessons</span>
                  </div>
                  <span className="font-bold text-slate-800">{availableLessons}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                    <span className="font-medium text-slate-600">Completed</span>
                  </div>
                  <span className="font-bold text-slate-800">
                    {recentProgress.filter(p => p.isCompleted).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-amber-500" />
                    </div>
                    <span className="font-medium text-slate-600">Achievements</span>
                  </div>
                  <span className="font-bold text-slate-800">
                    {achievements.filter(a => a.unlocked).length}
                  </span>
                </div>
              </div>
            </div>

            {/* New Achievements */}
            {newAchievements.length > 0 && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
                <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-4">
                  <Trophy className="w-5 h-5" />
                  New Achievements!
                </h3>
                <div className="space-y-3">
                  {newAchievements.slice(0, 2).map((ach) => (
                    <div key={ach.id} className="flex items-center gap-3 bg-white/60 rounded-xl p-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Star className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-bold text-amber-800">{ach.name}</p>
                        <p className="text-xs text-amber-600">+{ach.xpReward} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Daily Tip */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Daily Tip
              </h3>
              <p className="text-white/90 text-sm leading-relaxed">
                Complete just one more chapter today to maintain your streak and earn bonus XP!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
