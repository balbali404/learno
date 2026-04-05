'use client';

import { FileText, Download, Eye, CheckCircle, Clock } from 'lucide-react';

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

export function ReportsContent() {
  const approvedCount = reports.filter(r => r.status === 'Approved').length;
  const pendingCount  = reports.filter(r => r.status === 'Pending Review').length;
  const draftCount    = reports.filter(r => r.status === 'Draft').length;

  return (
    <div className="p-6 max-w-screen-xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Reports</h1>
          <p className="text-slate-400 text-sm mt-1">Session summaries and teaching feedback</p>
        </div>
        <button className="flex items-center gap-2 bg-[#54C3EF] hover:bg-[#38b6e8] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Download size={14} /> Export All
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Approved',       count: approvedCount, text: 'text-green-600', bg: 'bg-green-50 border-green-100'  },
          { label: 'Pending Review', count: pendingCount,  text: 'text-amber-600', bg: 'bg-amber-50 border-amber-100'  },
          { label: 'Drafts',         count: draftCount,    text: 'text-slate-600', bg: 'bg-slate-50 border-slate-200'  },
        ].map(item => (
          <div key={item.label} className={`rounded-xl p-4 border ${item.bg} text-center`}>
            <p className={`text-3xl font-bold ${item.text}`}>{item.count}</p>
            <p className="text-sm text-slate-400 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
        <span className="text-lg flex-shrink-0">🔒</span>
        <div>
          <p className="text-sm font-semibold text-slate-700">Teacher control of AI content</p>
          <p className="text-sm text-slate-500 mt-0.5">All AI-generated lesson summaries remain as drafts until you validate and approve them. Nothing is shared without your explicit approval.</p>
        </div>
      </div>

      <div className="space-y-3">
        {reports.map(report => {
          const Icon = StatusIcon[report.status];
          return (
            <div key={report.id} className="bg-white rounded-xl border border-slate-100 p-5 hover:border-slate-200 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full border ${statusBadge[report.status]}`}>
                      <Icon size={11} /> {report.status}
                    </span>
                    <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">{report.type} Report</span>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{report.class}</span>
                  </div>
                  <h2 className="font-semibold text-slate-800">{report.title}</h2>
                  <p className="text-slate-400 text-xs mt-0.5">{report.date}</p>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">{report.summary}</p>
                  <div className="flex items-center gap-6 mt-3">
                    <div>
                      <p className="text-xs text-slate-400">Engagement</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#54C3EF] rounded-full" style={{ width: `${report.engagement}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-[#54C3EF]">{report.engagement}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Attention</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-slate-400 rounded-full" style={{ width: `${report.attention}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-slate-500">{report.attention}%</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button className="flex items-center gap-1.5 text-xs text-[#54C3EF] font-medium px-3 py-2 rounded-lg bg-[#54C3EF]/10 hover:bg-[#54C3EF]/20 transition-colors">
                    <Eye size={12} /> View
                  </button>
                  <button className="flex items-center gap-1.5 text-xs text-slate-500 font-medium px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200">
                    <Download size={12} /> Export
                  </button>
                  {report.status === 'Draft' && (
                    <button className="flex items-center gap-1.5 text-xs text-green-600 font-medium px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 transition-colors border border-green-100">
                      <CheckCircle size={12} /> Approve
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
