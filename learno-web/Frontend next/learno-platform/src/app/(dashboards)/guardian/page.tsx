"use client";

import { useState } from "react";
import { Bell, CheckCircle2, Plus, Shield, Loader2 } from "lucide-react";
import { LinkedStudents } from "@/components/dashboard/guardian/LinkedStudents";
import { RegisterStudentModal } from "@/components/dashboard/guardian/RegisterStudentModal";
import { useGuardianStudents } from "@/hooks/useGuardianData";
import { useAuth } from "@/contexts/AuthContext";

export default function GuardianDashboard() {
  const { user } = useAuth();
  const { students, isLoading, refetch } = useGuardianStudents();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calculate stats from students data
  const approvedStudents = students.filter(s => s.enrollment?.status === 'APPROVED');
  const pendingStudents = students.filter(s => s.enrollment?.status === 'PENDING');
  const hasAlerts = false; // Would come from API

  const guardianName = user?.fullName?.split(' ')[0] || 'Guardian';

  return (
    <div className="animate-fade-in space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Guardian Portal</h1>
          <p className="text-slate-500 mt-1">
            Welcome back, {guardianName}. Monitor your children's academic journey.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#81D4FA] hover:bg-[#4FC3F7] text-white rounded-xl font-bold shadow-md transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Register Student</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Status & Stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Card */}
          {isLoading ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
            </div>
          ) : pendingStudents.length > 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
                  <Bell className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Enrollment Pending</h2>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {pendingStudents.length} student{pendingStudents.length > 1 ? 's' : ''} awaiting school approval.
                    You'll be notified once the enrollment is confirmed.
                  </p>
                </div>
              </div>
            </div>
          ) : approvedStudents.length > 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">All Clear Today</h2>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    Your {approvedStudents.length > 1 ? 'children are' : 'child is'} currently enrolled and attending scheduled sessions.
                    No critical alerts have been reported in the last 24 hours.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Plus className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Get Started</h2>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    Register your first student to start monitoring their academic progress and receive real-time updates.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-4xl font-black text-slate-800">{approvedStudents.length}</p>
              <p className="text-sm font-medium text-slate-500 mt-1">Enrolled Students</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-4xl font-black text-slate-800">{pendingStudents.length}</p>
              <p className="text-sm font-medium text-slate-500 mt-1">Pending Enrollments</p>
            </div>
          </div>

          {/* Recent Activity / Alerts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-500" />
                Recent Activity
              </h2>
              <button className="text-xs font-bold text-blue-500 hover:underline">View all</button>
            </div>

            <div className="space-y-3">
              {students.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400">
                  <Bell className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No activity yet</p>
                  <p className="text-sm mt-1">Register a student to see updates here</p>
                </div>
              ) : (
                students.slice(0, 3).map((student) => (
                  <div key={student.id} className="bg-white p-4 rounded-xl flex items-center justify-between border border-slate-100 hover:border-blue-100 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        student.enrollment?.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-500' :
                        student.enrollment?.status === 'PENDING' ? 'bg-amber-50 text-amber-500' :
                        'bg-blue-50 text-blue-500'
                      }`}>
                        {student.enrollment?.status === 'APPROVED' ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : student.enrollment?.status === 'PENDING' ? (
                          <Bell className="w-5 h-5" />
                        ) : (
                          <Shield className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[10px] font-black uppercase tracking-widest ${
                            student.enrollment?.status === 'APPROVED' ? 'text-emerald-500' :
                            student.enrollment?.status === 'PENDING' ? 'text-amber-500' :
                            'text-blue-500'
                          }`}>
                            {student.enrollment?.status || 'Registered'}
                          </span>
                          <span className="text-[10px] text-slate-400">• {student.fullName}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-700">
                          {student.enrollment?.status === 'APPROVED'
                            ? `Enrolled in ${student.enrollment?.class?.name}`
                            : student.enrollment?.status === 'PENDING'
                            ? 'Awaiting school approval'
                            : 'Enrollment status unknown'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Linked Students */}
        <div className="space-y-6">
          <LinkedStudents />
        </div>
      </div>

      <RegisterStudentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
