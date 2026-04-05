'use client';

import { AlertCircle, ChevronDown, Info, Shield } from 'lucide-react';

export function Dashboard() {
  const selectedChild = 'Ali - Grade 9';

  return (
    <div className="space-y-6">
      <header>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-3xl font-semibold text-[#2C3E50]">
            Guardian Dashboard
          </h2>

          <div className="relative">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300">
              <span className="font-medium text-gray-700">{selectedChild}</span>
              <ChevronDown size={18} className="text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">Engagement Level</p>
          <p className="text-4xl font-semibold text-[#2C3E50] mb-1">High</p>
          <p className="text-sm text-gray-600">Active participation</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">Performance Trend</p>
          <p className="text-4xl font-semibold text-[#2C3E50] mb-1">Positive</p>
          <p className="text-sm text-[#10B981]">8% up this month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xl font-semibold text-[#2C3E50]">Insights</h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                AI-generated insights (non-diagnostic)
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex gap-3 p-4 bg-[#EBF4FF] rounded-lg border border-[#BFDBFE]">
                <Info size={20} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
                <p className="text-gray-700">
                  Your child focuses better during interactive lessons
                </p>
              </div>

              <div className="flex gap-3 p-4 bg-[#EBF4FF] rounded-lg border border-[#BFDBFE]">
                <Info size={20} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
                <p className="text-gray-700">Focus may decrease during long sessions</p>
              </div>

              <div className="flex gap-3 p-4 bg-[#EBF4FF] rounded-lg border border-[#BFDBFE]">
                <Info size={20} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
                <p className="text-gray-700">
                  Math comprehension is strongest in the morning hours
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-[#2C3E50] mb-4">
              Teacher Messages
            </h3>

            <div className="space-y-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <p className="text-gray-700 mb-3">
                  Ali is progressing well in mathematics. His problem-solving
                  skills are improving each week.
                </p>
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-gray-700">
                      Ms. Sarah Johnson
                    </span>
                    <span className="mx-2">-</span>
                    <span>March 25, 2026</span>
                  </div>
                  <button className="px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-[#EBF4FF] rounded-lg">
                    Reply
                  </button>
                </div>
              </div>

              <div className="p-4 border border-gray-200 rounded-lg">
                <p className="text-gray-700 mb-3">
                  Great participation in today&apos;s physics lab. Ali shows
                  strong curiosity about the subject.
                </p>
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-gray-700">
                      Mr. Ahmed Hassan
                    </span>
                    <span className="mx-2">-</span>
                    <span>March 23, 2026</span>
                  </div>
                  <button className="px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-[#EBF4FF] rounded-lg">
                    Reply
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-[#2C3E50] mb-4">Alerts</h3>

            <div className="space-y-3">
              <div className="flex gap-3 p-4 bg-[#FEF9C3] rounded-lg border border-[#FDE047]">
                <AlertCircle
                  size={20}
                  className="text-[#CA8A04] flex-shrink-0 mt-0.5"
                />
                <p className="text-sm text-gray-700">
                  Your child may need support maintaining focus during afternoon
                  sessions
                </p>
              </div>

              <div className="flex gap-3 p-4 bg-[#DCFCE7] rounded-lg border border-[#86EFAC]">
                <Info size={20} className="text-[#16A34A] flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  A small improvement in morning routine could help readiness for
                  class
                </p>
              </div>
            </div>
          </section>

          <section className="bg-gradient-to-br from-[#EBF4FF] to-white rounded-xl p-6 shadow-sm border border-[#BFDBFE]">
            <div className="flex items-start gap-3 mb-3">
              <Shield size={24} className="text-[#2563EB] flex-shrink-0" />
              <h3 className="text-lg font-semibold text-[#2C3E50]">
                Privacy Protected
              </h3>
            </div>

            <p className="text-sm text-gray-700 leading-relaxed">
              No video data is stored. Only behavioral patterns are analyzed to
              support your child&apos;s learning journey.
            </p>

            <button className="mt-4 text-sm text-[#2563EB] hover:underline font-medium">
              Learn more about our privacy practices -&gt;
            </button>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-[#2C3E50] mb-4">
              This Week
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Attendance</span>
                  <span className="text-sm font-semibold text-[#2C3E50]">
                    5/5 days
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-[#10B981] h-2 rounded-full w-full" />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Assignments</span>
                  <span className="text-sm font-semibold text-[#2C3E50]">
                    4/5 completed
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-[#2563EB] h-2 rounded-full w-4/5" />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">
                    Class Participation
                  </span>
                  <span className="text-sm font-semibold text-[#2C3E50]">
                    High
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-[#10B981] h-2 rounded-full w-[90%]" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}