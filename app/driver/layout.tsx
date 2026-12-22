'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Icon } from '@/components/ui';
import { config } from '@/lib/config';
import { isLive } from '@/lib/data';
import { resetDemo, useSession } from '@/lib/session';

const TABS: [string, string, string][] = [
  ['/driver', 'Today', 'home'],
  ['/driver/shift', 'Start', 'truck'],
  ['/driver/fuel', 'Fuel', 'fuel'],
  ['/driver/report', 'Report', 'alert'],
  ['/driver/me', 'Me', 'user'],
];

export default function DriverLayout({ children }: { children: ReactNode }) {
  const { session, ready } = useSession();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (ready && session?.role !== 'driver') router.replace('/login?as=driver');
  }, [ready, session, router]);
  if (!ready || session?.role !== 'driver') return null;
  return (
    <div className="shell driver">
      {config.demoBanner && !isLive && (
        <div className="banner">
          <b>Demo</b> with sample data. <button onClick={resetDemo}>Reset</button>
        </div>
      )}
      <header className="top">
        <div className="brand">
          <i />
          Fleet Control
        </div>
        <span className="small" style={{ color: 'var(--soft)' }}>{session.name}</span>
      </header>
      <main className="main">{children}</main>
      <nav className="tabbar">
        {TABS.map(([href, label, icon]) => (
          <Link key={href} href={href} className={path === href ? 'on' : ''}>
            <Icon n={icon} /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
