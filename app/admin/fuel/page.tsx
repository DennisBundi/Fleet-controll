'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Chips, Loading, Tag } from '@/components/ui';
import { analyse, kes, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

const FILTERS = ['All', 'Flagged', 'To review'] as const;

export default function Fuel() {
  const { data: f, loading } = useFleet();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Flagged');
  const [tid, setTid] = useState('');
  const [odo, setOdo] = useState('');
  const [litres, setLitres] = useState('');
  const [price, setPrice] = useState('193');
  const t = f?.trucks.find((x) => x.id === tid);
  const prev = t ? t.odometer - 640 : 0;

  useEffect(() => {
    if (t) setOdo(String(t.odometer));
  }, [t]);
  if (loading || !f) return <Loading />;

  const calc = t && odo && litres ? analyse({ odoPrev: prev, odo: Number(odo), litres: Number(litres), pricePerL: Number(price) || 0 }, t.kmPerL, f.settings.fuelFlagPct) : null;

  const rows = f.fuel
    .map((s) => {
      const tr = f.trucks.find((x) => x.id === s.truckId)!;
      return { s, tr, a: analyse(s, tr.kmPerL, f.settings.fuelFlagPct) };
    })
    .filter((r) => (filter === 'All' ? true : filter === 'Flagged' ? r.a.flagged : r.a.flagged && !r.s.reviewed));

  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">Litres bought against distance driven</div>
        <h1>Fuel check</h1>
      </div>

      <div className="card">
        <h3>Check a fill-up</h3>
        <p className="small muted" style={{ marginBottom: 12 }}>
          Pick a truck, then enter the odometer and litres. This is the same calculation the system runs on every driver entry.
        </p>
        <div className="grid g2">
          <label className="field">
            <span>Truck</span>
            <select className="input" value={tid} onChange={(e) => setTid(e.target.value)}>
              <option value="">Choose</option>
              {f.trucks.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.plate} ({x.kmPerL} km/L)
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Odometer now (km)</span>
            <input className="input" inputMode="numeric" value={odo} onChange={(e) => setOdo(e.target.value)} />
          </label>
          <label className="field">
            <span>Litres bought</span>
            <input className="input" inputMode="decimal" value={litres} onChange={(e) => setLitres(e.target.value)} />
          </label>
          <label className="field">
            <span>Price per litre (KES)</span>
            <input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        </div>
        {t && <div className="small muted">Previous fill-up odometer: {prev.toLocaleString('en-KE')} km</div>}
        {calc && (
          <div className={'result' + (calc.flagged ? ' bad' : '')} style={{ marginTop: 12 }}>
            <div className="big num">{calc.flagged ? `+${calc.pct.toFixed(0)}% above normal` : 'Looks normal'}</div>
            <div className="small" style={{ marginTop: 6 }}>
              {calc.km} km should use about {Math.round(calc.expected)} L. Bought {litres} L.
              {calc.flagged ? ` That is ${Math.round(calc.extra)} L extra, about ${kes(calc.costExtra)}.` : ''}
            </div>
          </div>
        )}
      </div>

      <Chips items={FILTERS} value={filter} onChange={setFilter} />
      <div className="card flat">
        {rows.length === 0 && <div className="empty">Nothing here.</div>}
        {rows.slice(0, 40).map(({ s, tr, a }) => (
          <Link key={s.id} href={`/admin/fuel/${s.id}`} className="row">
            <div className="grow">
              <div className="t">
                <span className="plate">{tr.plate}</span> · {s.litres} L
              </div>
              <div className="s">
                {s.place} · {when(s.at)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Tag tone={a.flagged ? 'bad' : 'ok'}>{a.flagged ? `+${a.pct.toFixed(0)}%` : 'OK'}</Tag>
              {a.flagged && <div className="s">{s.reviewed ? 'Reviewed' : 'To review'}</div>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
