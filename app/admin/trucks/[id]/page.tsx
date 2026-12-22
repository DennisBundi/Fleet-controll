'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Avatar, Back, Card, Chips, KV, Loading, Tag, TruckArt, statusTone } from '@/components/ui';
import { analyse, kes, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

const TABS = ['Fuel', 'Incidents'] as const;

export default function TruckDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: f, loading } = useFleet();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Fuel');
  if (loading || !f) return <Loading />;
  const t = f.trucks.find((x) => x.id === id);
  if (!t) return <div className="empty">Truck not found.</div>;
  const d = f.drivers.find((x) => x.truckId === t.id);
  const fuel = f.fuel.filter((s) => s.truckId === t.id);
  const inc = f.incidents.filter((i) => i.truckId === t.id);
  const rows = fuel.map((s) => ({ s, a: analyse(s, t.kmPerL, f.settings.fuelFlagPct) }));
  const recent = rows.slice(0, 6);
  const km = recent.reduce((n, r) => n + r.a.km, 0);
  const litres = recent.reduce((n, r) => n + r.s.litres, 0);
  const actual = litres > 0 ? km / litres : 0;
  const shift = f.shifts.find((s) => s.truckId === t.id);

  return (
    <div className="stack">
      <Back href="/admin/trucks" label="Trucks" />
      <div className="truckart">
        <TruckArt width={220} label={t.plate} />
      </div>
      <div className="page-h">
        <h1 className="plate">{t.plate}</h1>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Tag tone={statusTone(t.status)}>{t.status}</Tag>
          <Tag>{t.size}</Tag>
        </div>
      </div>

      <div className="grid g2 cards">
        <Card title="Assigned driver" flat>
          {d ? (
            <Link href={`/admin/drivers/${d.id}`} className="row">
              <Avatar name={d.name} photo={d.photo} />
              <div className="grow">
                <div className="t">{d.name}</div>
                <div className="s">{d.phone}</div>
              </div>
            </Link>
          ) : (
            <div className="empty">No driver assigned.</div>
          )}
        </Card>
        <Card title="Truck" flat>
          <KV k="Route" v={t.route} />
          <KV k="Odometer" v={t.odometer.toLocaleString('en-KE') + ' km'} />
          <KV k="Normal fuel use" v={t.kmPerL.toFixed(1) + ' km/L'} />
          <KV k="Recent fuel use" v={actual ? actual.toFixed(1) + ' km/L' : 'No data'} />
          <KV k="Off route today" v={t.offRouteKm + ' km'} />
          <KV k="Shift today" v={shift ? 'Started ' + when(shift.startedAt) : 'Not started'} />
        </Card>
      </div>

      <Chips items={TABS} value={tab} onChange={setTab} />
      <div className="card flat">
        {tab === 'Fuel' && (
          <>
            {rows.length === 0 && <div className="empty">No fuel logged.</div>}
            {rows.slice(0, 10).map(({ s, a }) => (
              <Link key={s.id} href={`/admin/fuel/${s.id}`} className="row">
                <div className="grow">
                  <div className="t">
                    {s.litres} L at {s.place}
                  </div>
                  <div className="s">
                    {when(s.at)} · {kes(s.litres * s.pricePerL)}
                  </div>
                </div>
                <Tag tone={a.flagged ? 'bad' : 'ok'}>{a.flagged ? `+${a.pct.toFixed(0)}%` : 'OK'}</Tag>
              </Link>
            ))}
          </>
        )}
        {tab === 'Incidents' && (
          <>
            {inc.length === 0 && <div className="empty">No incidents logged.</div>}
            {inc.map((i) => (
              <div key={i.id} className="row">
                <div className="grow">
                  <div className="t">{i.kind}</div>
                  <div className="s">
                    {i.place} · {when(i.at)}
                  </div>
                  <div className="s">{i.note}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Tag tone={i.status === 'Open' ? 'gold' : undefined}>{i.status}</Tag>
                  {i.cost ? <div className="s num">{kes(i.cost)}</div> : null}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
