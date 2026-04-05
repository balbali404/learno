'use client';

import Image from 'next/image';
import { Bell, ChevronDown } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header
      className="bg-white px-7 py-4 flex items-center justify-between sticky top-0 z-10"
      style={{ borderBottom: '1px solid #ECEEF4' }}
    >
      <div>
        <h1 className="text-slate-800" style={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.2 }}>
          {title}
        </h1>
        {subtitle ? (
          <p className="text-slate-400 mt-0.5" style={{ fontSize: '13px', fontWeight: 400 }}>
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <button
          className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
          style={{ border: '1px solid #ECEEF4', background: '#FAFBFC' }}
        >
          <Bell className="text-slate-500" style={{ width: '17px', height: '17px' }} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
            <span className="text-white" style={{ fontSize: '9px', fontWeight: 700 }}>
              5
            </span>
          </span>
        </button>

        <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full overflow-hidden">
            <Image
              src="/admin/sarah-admin.svg"
              alt="Sarah Admin"
              width={32}
              height={32}
              className="w-full h-full"
            />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-slate-700" style={{ fontSize: '13px', fontWeight: 600, lineHeight: 1.2 }}>
              Sarah Admin
            </p>
            <p className="text-slate-400" style={{ fontSize: '11px' }}>
              Administrator
            </p>
          </div>
          <ChevronDown className="text-slate-400" style={{ width: '14px', height: '14px' }} />
        </button>
      </div>
    </header>
  );
}

