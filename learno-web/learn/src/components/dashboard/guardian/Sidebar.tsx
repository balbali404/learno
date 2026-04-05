'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  MessageSquare,
  Settings,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

const navItems = [
  { path: '/guardian', icon: Home, label: 'Dashboard', exact: true },
  { path: '/guardian/children', icon: Users, label: 'My Children' },
  { path: '/guardian/progress', icon: TrendingUp, label: 'Progress' },
  { path: '/guardian/messages', icon: MessageSquare, label: 'Messages' },
  { path: '/guardian/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

function isActiveRoute(pathname: string, path: string, exact?: boolean) {
  if (exact) {
    return pathname === path;
  }

  return pathname.startsWith(path);
}

export function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {sidebarOpen ? (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:relative z-30 w-64 h-full bg-white border-r border-gray-200 p-6 flex flex-col transition-transform duration-300`}
      >
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EBF4FF] border border-[#BFDBFE] flex items-center justify-center">
                <Image
                  src="/guardian/brand-mark.svg"
                  alt="Learno"
                  width={20}
                  height={20}
                  priority
                />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-[#2C3E50] leading-none">
                  Learno
                </h1>
                <p className="text-sm text-gray-500 mt-1">Guardian Portal</p>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="space-y-2 flex-1 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, label, exact }) => {
            const active = isActiveRoute(pathname, path, exact);

            return (
              <Link
                key={path}
                href={path}
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                  active
                    ? 'bg-[#EBF4FF] text-[#2563EB]'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50">
            <Image
              src="/guardian/guardian-parent.svg"
              alt="Guardian profile"
              width={36}
              height={36}
              className="rounded-full"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                Ahmed Al-Mansour
              </p>
              <p className="text-xs text-gray-500 truncate">Parent Account</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
