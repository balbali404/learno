'use client';

import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AdminShellProps {
  children: React.ReactNode;
}

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/admin': {
    title: 'Dashboard',
    subtitle: 'School Administration - Learno Platform',
  },
  '/admin/students': { title: 'Students', subtitle: '248 enrolled students' },
  '/admin/teachers': { title: 'Teachers', subtitle: '67 active teachers' },
  '/admin/analytics': { title: 'Analytics', subtitle: 'Detailed reports and insights' },
  '/admin/alerts': { title: 'Alerts', subtitle: '5 unresolved alerts today' },
  '/admin/reports': { title: 'Reports', subtitle: 'Generated and scheduled reports' },
  '/admin/settings': { title: 'Settings', subtitle: 'Platform configuration' },
};

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const meta = pageMeta[pathname] ?? pageMeta['/admin'];

  return (
    <div
      className="flex min-h-screen"
      style={{
        background: '#F7F8FB',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 p-7 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

