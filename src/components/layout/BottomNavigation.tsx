'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { studentNavItems } from '@/config/navigation';

export function BottomNavigation() {
  const t = useTranslations();
  const pathname = usePathname();
  const { getLocalizedPath } = useLocalizedNavigation();

  // Build nav items with localized labels + paths
  const navItems = studentNavItems.map((item) => ({
    ...item,
    label: t(item.labelKey),
    path: getLocalizedPath(item.pathTemplate),
  }));

  return (
    <nav className="px-6 py-4">
      <div className="flex flex-wrap items-center justify-center">
        {navItems.map((item, index) => {
          // ✅ Determine if the current route matches (exact or starts with)
          const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);

          return (
            <div key={item.id} className="flex items-center">
              <Link
                href={item.path}
                className={`rounded-md px-6 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-muted/50 font-medium text-[#00B8B8]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                }`}
              >
                {item.label}
              </Link>

              {index < navItems.length - 1 && (
                <span className="text-muted-foreground/50 mx-2 select-none">|</span>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
