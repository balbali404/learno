'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BarChart3,
  Bell,
  FileText,
  Settings,
  Brain,
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/admin', exact: true },
  { icon: Users, label: 'Students', to: '/admin/students', badge: '248' },
  { icon: GraduationCap, label: 'Teachers', to: '/admin/teachers' },
  { icon: BarChart3, label: 'Analytics', to: '/admin/analytics' },
  { icon: Bell, label: 'Alerts', to: '/admin/alerts', badge: '5' },
  { icon: FileText, label: 'Reports', to: '/admin/reports' },
];

function isRouteActive(pathname: string, to: string, exact?: boolean) {
  if (exact) {
    return pathname === to;
  }

  return pathname.startsWith(to);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="w-60 min-h-screen bg-white flex flex-col flex-shrink-0"
      style={{ borderRight: '1px solid #ECEEF4' }}
    >
      <div
        className="px-5 py-5 flex items-center gap-3"
        style={{ borderBottom: '1px solid #ECEEF4' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: '#81D4FA' }}
        >
          <Brain className="w-4 h-4" style={{ color: '#0D47A1' }} />
        </div>
        <div>
          <span
            className="text-slate-800"
            style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.3px' }}
          >
            Learno
          </span>
          <p className="text-slate-400" style={{ fontSize: '11px', marginTop: '-1px' }}>
            School Admin
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p
          className="text-slate-400 uppercase px-3 mb-3"
          style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.09em' }}
        >
          Main Menu
        </p>
        {navItems.map(({ icon: Icon, label, to, badge, exact }) => {
          const active = isRouteActive(pathname, to, exact);

          return (
            <Link
              key={label}
              href={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 no-underline ${
                active ? 'text-slate-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
              style={{ background: active ? '#E1F5FE' : 'transparent' }}
            >
              <Icon
                className="flex-shrink-0 transition-colors"
                style={{
                  width: '18px',
                  height: '18px',
                  color: active ? '#0277BD' : undefined,
                }}
              />
              <span className="flex-1 text-left" style={{ fontSize: '13.5px', fontWeight: active ? 600 : 500 }}>
                {label}
              </span>
              {badge ? (
                <span
                  className="text-xs px-1.5 py-0.5 rounded-full"
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    background: active ? '#81D4FA' : '#F1F5F9',
                    color: active ? '#0D47A1' : '#64748B',
                  }}
                >
                  {badge}
                </span>
              ) : null}
              {active ? (
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#81D4FA' }} />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-5 space-y-0.5" style={{ borderTop: '1px solid #ECEEF4', paddingTop: '12px' }}>
        <Link
          href="/admin/settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 no-underline ${
            pathname === '/admin/settings'
              ? 'text-slate-700'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
          }`}
          style={{ background: pathname === '/admin/settings' ? '#E1F5FE' : 'transparent' }}
        >
          <Settings
            className="flex-shrink-0 transition-colors"
            style={{
              width: '18px',
              height: '18px',
              color: pathname === '/admin/settings' ? '#0277BD' : undefined,
            }}
          />
          <span style={{ fontSize: '13.5px', fontWeight: pathname === '/admin/settings' ? 600 : 500 }}>
            Settings
          </span>
        </Link>

        <div className="mt-3 mx-1 p-3 rounded-xl bg-slate-50 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
            <Image
              src="/admin/sarah-admin.svg"
              alt="Sarah Admin"
              width={32}
              height={32}
              className="w-full h-full"
            />
          </div>
          <div className="min-w-0">
            <p className="text-slate-700 truncate" style={{ fontSize: '13px', fontWeight: 600 }}>
              Sarah Admin
            </p>
            <p className="text-slate-400 truncate" style={{ fontSize: '11px' }}>
              School Admin
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

