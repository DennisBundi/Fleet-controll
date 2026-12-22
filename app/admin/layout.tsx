'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui';
import { config } from '@/lib/config';
import { isLive } from '@/lib/data';
import { resetDemo, useSession } from '@/lib/session';

const NAV: [string, string, string][] = [
  ['/admin', 'Dashboard', 'home'],
  ['/admin/trucks', 'Trucks', 'truck'],
  ['/admin/drivers', 'Drivers', 'users'],
  ['/admin/fuel', 'Fuel check', 'fuel'],
  ['/admin/incidents', 'Incidents', 'alert'],
  ['/admin/map', 'Map', 'map'],
  ['/admin/reports', 'Reports', 'chart'],
  ['/admin/settings', 'Settings', 'cog'],
];
const TABS: [string, string, string][] = [
  ['/admin', 'Home', 'home'],
  ['/admin/trucks', 'Trucks', 'truck'],
  ['/admin/fuel', 'Fuel', 'fuel'],
  ['/admin/drivers', 'Drivers', 'users'],
  ['/admin/more', 'More', 'more'],
];
function Logo() {
  return (
    <>
      <span style={{ color: 'var(--gold)', fontWeight: 500 }}>F</span>leet Control
    </>
  );
}

const isOn = (path: string, href: string) => (href === '/admin' ? path === href : path.startsWith(href));

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { session, ready, logout } = useSession();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && session?.role !== 'owner') router.replace('/login?as=owner');
  }, [ready, session, router]);
  useEffect(() => setOpen(false), [path]);

  if (!ready || session?.role !== 'owner') return null;

  const links = (
    <div className="nav">
      {NAV.map(([href, label, icon]) => (
        <Link key={href} href={href} className={isOn(path, href) ? 'on' : ''}>
          <Icon n={icon} /> {label}
        </Link>
      ))}
      <Link href="/proposal">
        <Icon n="doc" /> What you get
      </Link>
      <button
        onClick={() => {
          logout();
          router.push('/');
        }}
      >
        <Icon n="logout" /> Sign out
      </button>
    </div>
  );

  return (
    <div className="shell admin">
      {config.demoBanner && !isLive && (
        <div className="banner">
          <b>Demo</b> with sample data. What you add stays on this device. <button onClick={resetDemo}>Reset</button>
        </div>
      )}
      <header className="top">
        <button className="iconbtn" aria-label="Menu" onClick={() => setOpen(true)}>
          <Icon n="menu" s={24} />
        </button>
        <div className="brand">
          <Logo />
        </div>
      </header>
      <div className={'drawer-bg' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' on' : '')}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
          <div className="brand">
            <Logo />
          </div>
          <button className="iconbtn" aria-label="Close" onClick={() => setOpen(false)}>
            <Icon n="close" />
          </button>
        </div>
        {links}
      </aside>
      <aside className="side">
        <div className="brand" style={{ marginBottom: 22 }}>
          <Logo />
        </div>
        {links}
        <div style={{ marginTop: 'auto', fontSize: 12, color: 'var(--mist)' }}>Signed in as {session.name}</div>
      </aside>
      <main className="main">
        <div className="wrapc">{children}</div>
      </main>
      <nav className="tabbar">
        {TABS.map(([href, label, icon]) => (
          <Link key={href} href={href} className={isOn(path, href) ? 'on' : ''}>
            <Icon n={icon} /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
