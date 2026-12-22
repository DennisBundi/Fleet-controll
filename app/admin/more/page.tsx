'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui';
import { resetDemo, useSession } from '@/lib/session';
import { isLive } from '@/lib/data';

const ITEMS: [string, string, string][] = [
  ['/admin/incidents', 'Incidents', 'alert'],
  ['/admin/map', 'Map', 'map'],
  ['/admin/reports', 'Reports', 'chart'],
  ['/admin/settings', 'Settings', 'cog'],
  ['/proposal', 'What you get', 'doc'],
];

export default function More() {
  const { logout } = useSession();
  const router = useRouter();
  return (
    <div className="stack">
      <div className="page-h">
        <h1>More</h1>
      </div>
      <div className="card flat">
        {ITEMS.map(([href, label, icon]) => (
          <Link key={href} href={href} className="row">
            <Icon n={icon} />
            <div className="grow t">{label}</div>
          </Link>
        ))}
        <button
          className="row"
          style={{ width: '100%', background: 'none', border: 0, cursor: 'pointer', textAlign: 'left' }}
          onClick={() => {
            logout();
            router.push('/');
          }}
        >
          <Icon n="logout" />
          <div className="grow t">Sign out</div>
        </button>
      </div>
      {!isLive && (
        <button className="btn ghost sm" onClick={resetDemo}>
          Reset demo data on this device
        </button>
      )}
    </div>
  );
}
