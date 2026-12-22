'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Avatar, Chips, Loading, Tag, statusTone } from '@/components/ui';
import { useFleet } from '@/lib/hooks';

const FILTERS = ['All', 'On trip', 'Idle', 'In repair'] as const;

export default function Trucks() {
  const { data: f, loading } = useFleet();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [q, setQ] = useState('');
  if (loading || !f) return <Loading />;
  const list = f.trucks.filter(
    (t) => (filter === 'All' || t.status === filter) && (t.plate + t.size).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">{f.trucks.length} trucks</div>
        <h1>Trucks</h1>
      </div>
      <input className="input" placeholder="Search plate or size" value={q} onChange={(e) => setQ(e.target.value)} />
      <Chips items={FILTERS} value={filter} onChange={setFilter} />
      <div className="card flat">
        {list.length === 0 && <div className="empty">No trucks match.</div>}
        {list.map((t) => {
          const d = f.drivers.find((x) => x.truckId === t.id);
          return (
            <Link key={t.id} href={`/admin/trucks/${t.id}`} className="row">
              <Avatar name={d?.name ?? '?'} photo={d?.photo} />
              <div className="grow">
                <div className="t plate">{t.plate}</div>
                <div className="s">
                  {d?.name ?? 'No driver'} · {t.size}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Tag tone={statusTone(t.status)}>{t.status}</Tag>
                {t.offRouteKm > f.settings.offRouteKm && (
                  <div className="s" style={{ color: 'var(--red)' }}>
                    +{t.offRouteKm} km off route
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
