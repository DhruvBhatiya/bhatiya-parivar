'use client';

import React from 'react';
import Link from 'next/link';
import {
  UserPlus,
  LogIn,
  Users,
  ShieldCheck,
  Calendar,
  Briefcase,
  Image as ImageIcon,
  Wallet,
  ChevronRight,
} from 'lucide-react';
import { QuickAccessLink } from './sidebar-config';

interface QuickAccessProps {
  links: QuickAccessLink[];
}

function renderIcon(name: QuickAccessLink['iconName']) {
  const cls = 'w-4 h-4 text-[#D4A84F] shrink-0';
  switch (name) {
    case 'user-plus':
      return <UserPlus className={cls} />;
    case 'log-in':
      return <LogIn className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    case 'briefcase':
      return <Briefcase className={cls} />;
    case 'image':
      return <ImageIcon className={cls} />;
    case 'wallet':
      return <Wallet className={cls} />;
  }
}

export default function QuickAccess({ links }: QuickAccessProps) {
  if (links.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
        Quick Access
      </div>
      <div className="space-y-1.5">
        {links.map((item) => (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            className="group flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] hover:bg-[#F7F7F7] hover:border-[#D4A84F]/60 transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {renderIcon(item.iconName)}
              <span className="text-xs font-medium text-[#263238] group-hover:text-[#142B4A] truncate">
                {item.label}
              </span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#142B4A] transition-colors shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
