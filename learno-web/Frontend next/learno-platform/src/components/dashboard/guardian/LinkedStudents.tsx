"use client";

import { User, Loader2, BookOpen, Trophy, ChevronRight } from "lucide-react";
import { useGuardianStudents, useGuardianStudentDetails } from "@/hooks/useGuardianData";
import type { GuardianStudent } from "@/lib/api";
import { useState } from "react";

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function StudentCard({ student, onClick }: { student: GuardianStudent; onClick: () => void }) {
  const enrollmentStatus = student.enrollment?.status || 'PENDING';
  const statusColors = {
    APPROVED: { bg: 'bg-emerald-500', text: 'text-emerald-600' },
    PENDING: { bg: 'bg-amber-500', text: 'text-amber-600' },
    REJECTED: { bg: 'bg-red-500', text: 'text-red-600' },
  };
  const colors = statusColors[enrollmentStatus] || statusColors.PENDING;

  return (
    <div
      className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:translate-y-[-2px] hover:border-blue-200 transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-[#F0F7FF] flex items-center justify-center text-[#81D4FA] font-bold text-lg">
          {student.profile?.avatarUrl ? (
            <img src={student.profile.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            getInitials(student.fullName)
          )}
        </div>
        <div>
          <h3 className="font-bold text-slate-800">{student.fullName}</h3>
          <p className="text-xs text-slate-500">
            {student.enrollment?.class?.name || 'No class assigned'}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${colors.bg}`}></div>
          <span className={`text-[11px] font-bold uppercase tracking-tighter ${colors.text}`}>
            {enrollmentStatus === 'APPROVED' ? 'Enrolled' : enrollmentStatus}
          </span>
        </div>
        <span className="text-[11px] font-bold text-blue-500 flex items-center gap-1">
          View Details
          <ChevronRight size={12} />
        </span>
      </div>
    </div>
  );
}

function StudentDetails({ studentId, onBack }: { studentId: string; onBack: () => void }) {
  const { student, progress, isLoading, error } = useGuardianStudentDetails(studentId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Failed to load student details</p>
        <button onClick={onBack} className="mt-4 text-blue-500 font-medium">Go back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="text-sm text-blue-500 font-medium flex items-center gap-1">
        ← Back to all students
      </button>

      {/* Student Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#F0F7FF] flex items-center justify-center text-[#81D4FA] font-bold text-2xl">
            {getInitials(student.fullName)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{student.fullName}</h2>
            <p className="text-slate-500">{student.enrollment?.class?.name || 'No class'} · {student.school?.name}</p>
          </div>
        </div>
      </div>

      {/* XP & Level */}
      {progress?.xp && (
        <div className="bg-gradient-to-r from-[#81D4FA] to-[#4FC3F7] p-6 rounded-2xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-xs font-bold uppercase tracking-wider">Level</p>
              <p className="text-4xl font-black">{progress.xp.level}</p>
            </div>
            <div className="text-right">
              <p className="text-white/80 text-xs font-bold uppercase tracking-wider">Total XP</p>
              <p className="text-3xl font-bold">{progress.xp.totalXP.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Lessons */}
      {progress?.recentLessons && progress.recentLessons.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-blue-500" />
            Recent Lessons
          </h3>
          <div className="space-y-3">
            {progress.recentLessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                <div>
                  <p className="font-medium text-slate-700">{lesson.lesson.title}</p>
                  <p className="text-xs text-slate-400">{lesson.lesson.subject.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800">{lesson.score || '—'}%</p>
                  <p className={`text-xs font-medium ${lesson.status === 'COMPLETED' ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {lesson.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      {progress?.recentAchievements && progress.recentAchievements.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-500" />
            Recent Achievements
          </h3>
          <div className="space-y-3">
            {progress.recentAchievements.map((ach) => (
              <div key={ach.id} className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="font-medium text-slate-700">{ach.achievement.name}</p>
                  <p className="text-xs text-slate-400">{ach.achievement.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function LinkedStudents() {
  const { students, isLoading, error } = useGuardianStudents();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-800">My Students</h2>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-800">My Students</h2>
        <div className="bg-red-50 p-4 rounded-xl text-red-600 text-sm">
          Failed to load students
        </div>
      </div>
    );
  }

  if (selectedStudentId) {
    return (
      <StudentDetails
        studentId={selectedStudentId}
        onBack={() => setSelectedStudentId(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-800">My Students</h2>

      {students.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center">
          <User className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">No students linked yet</p>
          <p className="text-slate-400 text-sm mt-1">Register a student to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onClick={() => setSelectedStudentId(student.id)}
            />
          ))}
        </div>
      )}

      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-white font-bold mb-2">Need Help?</h3>
          <p className="text-blue-100 text-xs leading-relaxed mb-4">
            Our support team is available 24/7 to assist with student registration and portal access.
          </p>
          <button className="w-full py-2 bg-white text-blue-600 rounded-lg text-xs font-bold shadow-sm hover:bg-blue-50 transition-colors">
            Contact Support
          </button>
        </div>
        <div className="absolute top-[-20px] right-[-20px] w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
