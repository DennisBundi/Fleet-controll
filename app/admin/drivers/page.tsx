'use client';
import Link from 'next/link';
import { Avatar, Icon, Loading, Tag } from '@/components/ui';
import { useFleet } from '@/lib/hooks';

export default function Drivers() {
  const { data: f, loading } = useFleet();
  if (loading || !f) return <Loading />;
  return (
    <div className="stack">
      <div className="page-h" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div>
          <div className="eyebrow">{f.drivers.length} drivers</div>
          <h1>Drivers</h1>
        </div>
        <Link href="/admin/drivers/new" className="btn gold sm">
          <Icon n="plus" s={16} /> Add
        </Link>
      </div>
      <div className="card flat">
        {f.drivers.map((d) => {
          const t = f.trucks.find((x) => x.id === d.truckId);
          return (
            <Link key={d.id} href={`/admin/drivers/${d.id}`} className="row">
              <Avatar name={d.name} photo={d.photo} />
              <div className="grow">
                <div className="t">{d.name}</div>
                <div className="s">ID {d.idNumber}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {t ? <span className="plate small">{t.plate}</span> : <Tag>No truck</Tag>}
                <div className="s">{d.kraPin ? 'KRA PIN on file' : 'No KRA PIN'}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
