'use client';

import { Award, Book, ChevronDown, Target, TrendingUp } from 'lucide-react';

export function Progress() {
  const selectedChild = 'Ali - Grade 9';
  const selectedPeriod = 'This Month';

  const subjects = [
    {
      name: 'Mathematics',
      current: 15,
      previous: 14,
      color: '#2563EB',
      trend: 'up',
      completion: 85,
    },
    {
      name: 'Physics',
      current: 13,
      previous: 12.5,
      color: '#10B981',
      trend: 'up',
      completion: 72,
    },
    {
      name: 'English',
      current: 16,
      previous: 15.5,
      color: '#F59E0B',
      trend: 'up',
      completion: 90,
    },
    {
      name: 'History',
      current: 14,
      previous: 14.5,
      color: '#8B5CF6',
      trend: 'down',
      completion: 78,
    },
    {
      name: 'Biology',
      current: 15.5,
      previous: 15,
      color: '#EC4899',
      trend: 'up',
      completion: 88,
    },
  ];

  const achievements = [
    {
      title: 'Perfect Attendance',
      description: '5 weeks in a row',
      icon: Award,
      color: 'bg-[#DCFCE7] text-[#16A34A]',
    },
    {
      title: 'Top Performer',
      description: 'Mathematics - March 2026',
      icon: TrendingUp,
      color: 'bg-[#EBF4FF] text-[#2563EB]',
    },
    {
      title: 'Quick Learner',
      description: 'Completed 12 modules',
      icon: Book,
      color: 'bg-[#FEF9C3] text-[#CA8A04]',
    },
  ];

  const weeklyProgress = [
    { week: 'Week 1', score: 13.5 },
    { week: 'Week 2', score: 14.2 },
    { week: 'Week 3', score: 14.8 },
    { week: 'Week 4', score: 14.5 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-[#2C3E50]">Progress Report</h2>
          <p className="text-gray-600 mt-1">
            Track academic performance and achievements
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <button className="w-full sm:w-auto flex items-center justify-between gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300">
              <span className="font-medium text-gray-700">{selectedPeriod}</span>
              <ChevronDown size={18} className="text-gray-400" />
            </button>
          </div>
          <div className="relative">
            <button className="w-full sm:w-auto flex items-center justify-between gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300">
              <span className="font-medium text-gray-700">{selectedChild}</span>
              <ChevronDown size={18} className="text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#EBF4FF] rounded-lg flex items-center justify-center">
              <TrendingUp className="text-[#2563EB]" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Overall Average</p>
              <p className="text-2xl font-semibold text-[#2C3E50]">14.7/20</p>
            </div>
          </div>
          <p className="text-sm text-[#10B981]">6% improvement this month</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#DCFCE7] rounded-lg flex items-center justify-center">
              <Target className="text-[#10B981]" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Subjects Improving</p>
              <p className="text-2xl font-semibold text-[#2C3E50]">4 of 5</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">On track with learning goals</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#FEF9C3] rounded-lg flex items-center justify-center">
              <Award className="text-[#CA8A04]" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Achievements</p>
              <p className="text-2xl font-semibold text-[#2C3E50]">3</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Earned this month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-xl font-semibold text-[#2C3E50] mb-6">
            Subject Performance
          </h3>
          <div className="space-y-6">
            {subjects.map((subject) => (
              <div key={subject.name}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: subject.color }}
                    />
                    <span className="font-medium text-gray-700">{subject.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">
                      {subject.previous} -&gt; {subject.current}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        subject.trend === 'up' ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      {subject.trend === 'up' ? 'up' : 'down'}{' '}
                      {Math.abs(subject.current - subject.previous).toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${subject.completion}%`,
                      backgroundColor: subject.color,
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {subject.completion}% of curriculum completed
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-[#2C3E50] mb-4">
              Achievements
            </h3>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.title}
                  className={`flex items-start gap-3 p-3 rounded-lg ${achievement.color}`}
                >
                  <achievement.icon size={20} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">{achievement.title}</p>
                    <p className="text-sm text-gray-600">{achievement.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-[#2C3E50] mb-4">Weekly Trend</h3>
            <div className="space-y-3">
              {weeklyProgress.map((week) => (
                <div key={week.week} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{week.week}</span>
                  <span className="text-sm font-semibold text-[#2C3E50]">
                    {week.score}/20
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}