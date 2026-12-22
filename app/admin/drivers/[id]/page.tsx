'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Avatar, Back, Card, KV, Loading, Tag } from '@/components/ui';
import { analyse, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

export default function DriverDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: f, loading } = useFleet();
  if (loading || !f) return <Loading />;
  const d = f.drivers.find((x) => x.id === id);
  if (!d) return <div className="empty">Driver not found.</div>;
  const t = f.trucks.find((x) => x.id === d.truckId);
  const fuel = f.fuel.filter((s) => s.driverId === d.id).slice(0, 6);
  const inc = f.incidents.filter((i) => i.driverId === d.id);
  const flags = f.fuel.filter((s) => {
    const tr = f.trucks.find((x) => x.id === s.truckId);
    return s.driverId === d.id && tr && analyse(s, tr.kmPerL, f.settings.fuelFlagPct).flagged;
  }).length;

  return (
    <div className="stack">
      <Back href="/admin/drivers" label="Drivers" />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Avatar name={d.name} photo={d.photo} xl />
        <div>
          <h1 style={{ fontSize: 40 }}>{d.name}</h1>
          <div className="muted">{d.phone}</div>
        </div>
      </div>

      <div className="grid g2 cards">
        <Card title="Details" flat>
          <KV k="ID number" v={d.idNumber} />
          <KV k="KRA PIN" v={d.kraPin ?? <Tag>Not provided</Tag>} />
          <KV k="Phone" v={d.phone} />
          <KV k="Trips" v={d.trips} />
          <KV k="Fuel flags (all time)" v={flags} />
        </Card>
        <Card title="Assigned truck" flat>
          {t ? (
            <Link href={`/admin/trucks/${t.id}`} className="row">
              <div className="grow">
                <div className="t plate">{t.plate}</div>
                <div className="s">
                  {t.size} · {t.route}
                </div>
              </div>
              <Tag tone={t.status === 'On trip' ? 'ok' : 'idle'}>{t.status}</Tag>
            </Link>
          ) : (
            <div className="empty">No truck assigned.</div>
          )}
          <a className="btn ghost sm block" style={{ marginTop: 10 }} href={'https://wa.me/' + d.phone.replace(/\D/g, '').replace(/^0/, '254')}>
            Message on WhatsApp
          </a>
        </Card>
      </div>

      <Card title="Recent fuel" flat>
        {fuel.length === 0 && <div className="empty">No fuel logged.</div>}
        {fuel.map((s) => (
          <Link key={s.id} href={`/admin/fuel/${s.id}`} className="row">
            <div className="grow">
              <div className="t">
                {s.litres} L at {s.place}
              </div>
              <div className="s">{when(s.at)}</div>
            </div>
          </Link>
        ))}
      </Card>
      <Card title="Incidents reported" flat>
        {inc.length === 0 && <div className="empty">None.</div>}
        {inc.map((i) => (
          <div key={i.id} className="row">
            <div className="grow">
              <div className="t">{i.kind}</div>
              <div className="s">
                {i.place} · {when(i.at)}
              </div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
