'use client';
import { useState } from 'react';
import { Chips, Loading, Tag } from '@/components/ui';
import { kes, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

const FILTERS = ['All', 'Puncture', 'Breakdown', 'Police stop', 'Accident', 'Other'] as const;

export default function Incidents() {
  const { data: f, loading } = useFleet();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  if (loading || !f) return <Loading />;
  const list = f.incidents.filter((i) => filter === 'All' || i.kind === filter);
  const cost = list.reduce((n, i) => n + (i.cost ?? 0), 0);
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">Reported by drivers, with photo, time and place</div>
        <h1>Incidents</h1>
      </div>
      <Chips items={FILTERS} value={filter} onChange={setFilter} />
      <div className="small muted">
        {list.length} reports · {kes(cost)} total cost
      </div>
      <div className="card flat">
        {list.length === 0 && <div className="empty">None.</div>}
        {list.map((i) => {
          const t = f.trucks.find((x) => x.id === i.truckId);
          const d = f.drivers.find((x) => x.id === i.driverId);
          return (
            <div key={i.id} className="row" style={{ alignItems: 'flex-start' }}>
              {i.photo && <img src={i.photo} alt="" style={{ width: 64, height: 64, objectFit: 'cover' }} />}
              <div className="grow">
                <div className="t">
                  {i.kind} · <span className="plate">{t?.plate}</span>
                </div>
                <div className="s">
                  {d?.name} · {i.place} · {when(i.at)}
                </div>
                <div className="s">{i.note}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Tag tone={i.status === 'Open' ? 'gold' : undefined}>{i.status}</Tag>
                {i.cost ? <div className="s num">{kes(i.cost)}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
