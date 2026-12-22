'use client';
import { useRouter } from 'next/navigation';
import { Avatar, Card, KV, Loading, Tag } from '@/components/ui';
import { useMe } from '@/lib/driver-hooks';
import { useSession } from '@/lib/session';
import { when } from '@/lib/fuel';

export default function Me() {
  const { data: me, loading } = useMe();
  const { logout } = useSession();
  const router = useRouter();
  if (loading) return <Loading />;
  if (!me) return <div className="empty">No driver profile found.</div>;
  const { driver, truck, incidents } = me;
  return (
    <div className="stack">
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Avatar name={driver.name} photo={driver.photo} xl />
        <div>
          <h1 style={{ fontSize: 36 }}>{driver.name}</h1>
          <div className="muted">{driver.phone}</div>
        </div>
      </div>
      <Card title="My details" flat>
        <KV k="ID number" v={driver.idNumber} />
        <KV k="KRA PIN" v={driver.kraPin ?? <Tag>Not provided</Tag>} />
        <KV k="Truck" v={truck ? truck.plate : 'None'} />
        <KV k="Trips" v={driver.trips} />
      </Card>
      <Card title="My reports" flat>
        {incidents.length === 0 && <div className="empty">None.</div>}
        {incidents.slice(0, 5).map((i) => (
          <div key={i.id} className="row">
            <div className="grow">
              <div className="t">{i.kind}</div>
              <div className="s">{i.place} · {when(i.at)}</div>
            </div>
            <Tag tone={i.status === 'Open' ? 'gold' : undefined}>{i.status}</Tag>
          </div>
        ))}
      </Card>
      <button
        className="btn ghost block"
        onClick={() => {
          logout();
          router.push('/');
        }}
      >
        Sign out
      </button>
    </div>
  );
}
