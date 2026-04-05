"use client";

import React from "react";
import { FileText, Download, Eye, CheckCircle, Clock, ShieldCheck, Search, Filter } from "lucide-react";

const reports = [
  { id: 1, title: 'Math 4A — Session Report',  date: 'Mar 26, 2026', class: 'Math 4A',    status: 'Approved',       engagement: 78, attention: 75, type: 'Session', summary: 'Strong session with good engagement. Minor attention drop at minute 25.' },
  { id: 2, title: 'Math 3B — Session Report',  date: 'Mar 25, 2026', class: 'Math 3B',    status: 'Draft',          engagement: 85, attention: 82, type: 'Session', summary: 'Excellent session. Highest engagement of the week. Interactive activities boosted participation.' },
  { id: 3, title: 'Math 5C — Session Report',  date: 'Mar 24, 2026', class: 'Math 5C',    status: 'Pending Review', engagement: 71, attention: 68, type: 'Session', summary: 'Below-average engagement. 3 students may need additional support. Recommend follow-up.' },
  { id: 4, title: 'Weekly Summary — Week 12',  date: 'Mar 22, 2026', class: 'All Classes', status: 'Approved',       engagement: 79, attention: 76, type: 'Weekly',  summary: 'Consistent performance across all classes. Math 3B leads with 85% engagement average.' },
  { id: 5, title: 'Math 2A — Session Report',  date: 'Mar 21, 2026', class: 'Math 2A',    status: 'Approved',       engagement: 90, attention: 88, type: 'Session', summary: 'Best session of the month. Young learners showed exceptional focus throughout.' },
];

const statusBadge: Record<string, string> = {
  Approved:       'bg-green-50 text-green-700 border-green-100',
  Draft:          'bg-slate-100 text-slate-500 border-slate-200',
  'Pending Review':'bg-amber-50 text-amber-700 border-amber-100',
};

const StatusIcon: Record<string, React.ElementType> = {
  Approved: CheckCircle, Draft: FileText, 'Pending Review': Clock,
};

export default function TeacherReportsPage() {
  const approvedCount = reports.filter(r => r.status === 'Approved').length;
  const pendingCount  = reports.filter(r => r.status === 'Pending Review').length;
  const draftCount    = reports.filter(r => r.status === 'Draft').length;

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Intelligence Reports</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Manage AI-synthesized lesson summaries and performance insights</p>
        </div>
        <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all text-sm flex items-center gap-2">
                <Download size={14} /> Batch Export
            </button>
            <button className="px-5 py-2.5 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center gap-2">
                <FileText size={14} /> New Manual Report
            </button>
        </div>
      </div>

      {/* Summary Stats Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Validated Reports', count: approvedCount,  color: '#22c55e', bg: 'bg-green-50/50', border: 'border-green-100' },
          { label: 'Awaiting Review',  count: pendingCount,   color: '#f59e0b', bg: 'bg-amber-50/50', border: 'border-amber-100' },
          { label: 'Current Drafts',   count: draftCount,     color: '#64748b', bg: 'bg-slate-50/50', border: 'border-slate-100' },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl p-6 border ${item.border} ${item.bg} flex items-center justify-between shadow-sm`}>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
              <p className="text-4xl font-black text-slate-800 tracking-tight">{item.count}</p>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-sm border ${item.border}`}>
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* AI Trust Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm">
            <ShieldCheck size={24} className="text-[#54C3EF]" />
        </div>
        <div>
          <p className="text-base font-bold text-slate-800 tracking-tight">Full Teacher Autonomy Over AI Insights</p>
          <p className="text-sm text-slate-500 mt-1 font-medium leading-relaxed">
            Every session summary generated by Learno AI is held in a "Draft" or "Pending" state. Insights are only shared with students and guardians after your explicit review and validation.
          </p>
        </div>
      </div>

      {/* Filters and List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
            <div className="relative group flex-1 max-w-md">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search by report title or class..."
                    className="w-full pl-11 pr-5 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all shadow-sm" 
                />
            </div>
            <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 flex items-center gap-2 shadow-sm">
                    <Filter size={14} /> Filter Status
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {reports.map(report => {
            const Icon = StatusIcon[report.status] || FileText;
            return (
              <div key={report.id} className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-md hover:border-[#54C3EF]/20 transition-all group shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap mb-3">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${statusBadge[report.status]}`}>
                        <Icon size={12} strokeWidth={3} /> {report.status}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100 uppercase tracking-widest">{report.type}</span>
                      <span className="text-[10px] font-bold text-[#54C3EF] bg-[#54C3EF]/5 px-3 py-1 rounded-full border border-[#54C3EF]/10 uppercase tracking-widest">{report.class}</span>
                    </div>
                    <h2 className="text-lg font-black text-slate-800 tracking-tight group-hover:text-[#54C3EF] transition-colors">{report.title}</h2>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mt-1">
                        <Clock size={12} />
                        <span>Generated on {report.date}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-3 leading-relaxed font-medium line-clamp-2">{report.summary}</p>
                    
                    <div className="flex items-center gap-8 mt-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Engagement Flow</p>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] rounded-full" style={{ width: `${report.engagement}%` }} />
                          </div>
                          <span className="text-xs font-black text-[#54C3EF]">{report.engagement}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Attention Index</p>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-slate-400 rounded-full" style={{ width: `${report.attention}%` }} />
                          </div>
                          <span className="text-xs font-black text-slate-500">{report.attention}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-row lg:flex-col gap-3 flex-shrink-0">
                    <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 text-xs font-bold text-[#54C3EF] px-5 py-3 rounded-xl bg-[#54C3EF]/5 border border-[#54C3EF]/10 hover:bg-[#54C3EF]/10 transition-all shadow-sm">
                      <Eye size={14} /> Review
                    </button>
                    <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 text-xs font-bold text-slate-500 px-5 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm">
                      <Download size={14} /> PDF
                    </button>
                    {report.status !== 'Approved' && (
                      <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 text-xs font-bold text-white px-5 py-3 rounded-xl bg-green-500 hover:bg-green-600 transition-all shadow-md active:scale-95">
                        <CheckCircle size={14} /> Validate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
