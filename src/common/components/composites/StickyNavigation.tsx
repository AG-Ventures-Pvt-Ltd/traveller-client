'use client';

import React from 'react';
import Link from 'next/link';
import { HouseIcon, SuitcaseRollingIcon, PersonSimpleHikeIcon, PhoneIcon, UserCircleIcon } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import { useDevice } from '@/common/hooks/useDevice';

interface StickyNavigationProps {
  showProfile?: boolean;
}

// Routes that pin their own CTA bar to the bottom (book now, pay, download ticket…).
// The pill would sit on top of it, so it steps aside there.
const HIDDEN_PREFIXES = ['/trip/', '/wallet', '/profile/mytrips/', '/profile/tickets', '/profile/transactions'];

const StickyNavigation: React.FC<StickyNavigationProps> = ({
  showProfile = true,
}) => {
  const pathname = usePathname();
  const { isDesktop, isHydrated } = useDevice();

  if (!isHydrated || isDesktop || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  const isActive = (path: string) => (path === '/' ? pathname === '/' : pathname.startsWith(path));

  const items = [
    { href: '/', label: 'Home', Icon: HouseIcon, active: isActive('/') },
    { href: '/trips', label: 'Trips', Icon: SuitcaseRollingIcon, active: isActive('/trips') },
    { href: '/treks', label: 'Treks', Icon: PersonSimpleHikeIcon, active: isActive('/treks') },
    { href: '/contact', label: 'Contact', Icon: PhoneIcon, active: isActive('/contact') },
    ...(showProfile
      ? [{ href: '/profile', label: 'Profile', Icon: UserCircleIcon, active: isActive('/profile') || isActive('/auth') }]
      : []),
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 pointer-events-none"
    >
      <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between rounded-full bg-[#454545] px-2 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
        {items.map(({ href, label, Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            className={`flex h-12 w-14 items-center justify-center rounded-full transition-colors active:scale-90 ${
              active ? 'bg-[#EEA0FF] text-black' : 'text-white hover:bg-white/10'
            }`}
          >
            <Icon size={28} weight={active ? 'fill' : 'regular'} />
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default StickyNavigation;
