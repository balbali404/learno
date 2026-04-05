'use client';

import { AlertCircle, Calendar, ChevronRight, Plus } from 'lucide-react';

export function MyChildren() {
  const children = [
    {
      id: 1,
      name: 'Ali',
      grade: 'Grade 9',
      avatar: 'A',
      avgGrade: '14.5/20',
      trend: 'up',
      engagement: 'High',
      attendance: '100%',
      alertCount: 1,
      subjects: 4,
      nextClass: 'Mathematics at 9:00 AM',
    },
    {
      id: 2,
      name: 'Leila',
      grade: 'Grade 7',
      avatar: 'L',
      avgGrade: '16.2/20',
      trend: 'up',
      engagement: 'Very High',
      attendance: '98%',
      alertCount: 0,
      subjects: 5,
      nextClass: 'Science at 10:30 AM',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-[#2C3E50]">My Children</h2>
          <p className="text-gray-600 mt-1">
            Manage and monitor your children&apos;s learning progress
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8]">
          <Plus size={18} />
          Add Child
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {children.map((child) => (
          <div
            key={child.id}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] rounded-full flex items-center justify-center text-white text-2xl font-semibold">
                  {child.avatar}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-[#2C3E50]">{child.name}</h3>
                  <p className="text-gray-600">{child.grade}</p>
                </div>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 text-[#2563EB] hover:bg-[#EBF4FF] rounded-lg font-medium">
                View Details
                <ChevronRight size={18} />
              </button>
            </div>

            {child.alertCount > 0 ? (
              <div className="mb-6 flex gap-3 p-4 bg-[#FEF9C3] rounded-lg border border-[#FDE047]">
                <AlertCircle size={20} className="text-[#CA8A04] flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  {child.alertCount} new alert{child.alertCount > 1 ? 's' : ''} -
                  Your child may need support maintaining focus during afternoon
                  sessions
                </p>
              </div>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Engagement</p>
                <p className="text-2xl font-semibold text-[#2C3E50]">
                  {child.engagement}
                </p>
                <p className="text-sm text-gray-600 mt-1">Active participation</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Attendance</p>
                <p className="text-2xl font-semibold text-[#2C3E50]">
                  {child.attendance}
                </p>
                <p className="text-sm text-gray-600 mt-1">This month</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Subjects</p>
                <p className="text-2xl font-semibold text-[#2C3E50]">
                  {child.subjects}
                </p>
                <p className="text-sm text-gray-600 mt-1">Currently enrolled</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar size={18} />
                <span className="text-sm">Next class: {child.nextClass}</span>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
                  View Schedule
                </button>
                <button className="px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-[#EBF4FF] rounded-lg">
                  View Progress
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}