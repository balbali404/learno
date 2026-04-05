'use client';

import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Sidebar } from './Sidebar';

interface GuardianShellProps {
  children: React.ReactNode;
}

export function GuardianShell({ children }: GuardianShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
        <button
          onClick={() => setSidebarOpen(true)}
          className="mb-4 inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 lg:hidden"
        >
          <Menu size={18} />
          Menu
        </button>

        {children}
      </main>
    </div>
  );
}
