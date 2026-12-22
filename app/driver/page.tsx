'use client';
import Link from 'next/link';
import { Card, Icon, Loading, Tag, TruckArt } from '@/components/ui';
import { useMe } from '@/lib/driver-hooks';
import { when } from '@/lib/fuel';

export default function DriverHome() {
  const { data: me, loading } = useMe();
  if (loading) return <Loading />;
  if (!me) return <div className="empty">No driver profile found.</div>;
  const { driver, truck, shift, fuel } = me;
  const today = new Date().toDateString();
  const todays = fuel.filter((s) => new Date(s.at).toDateString() === today);

  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">Hello</div>
        <h1>{driver.name.split(' ')[0]}</h1>
      </div>
      {truck ? (
        <div className="card">
          <div className="truckart" style={{ marginBottom: 12 }}>
            <TruckArt width={180} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="plate" style={{ fontSize: 20 }}>{truck.plate}</div>
              <div className="small muted">{truck.size} · {truck.route}</div>
            </div>
            <Tag tone={shift ? 'ok' : 'gold'}>{shift ? 'Shift started' : 'Not started'}</Tag>
          </div>
        </div>
      ) : (
        <div className="alert-box">No truck is assigned to you yet.</div>
      )}

      {!shift ? (
        <Link href="/driver/shift" className="btn gold block">
          <Icon n="camera" s={18} /> Start your shift
        </Link>
      ) : (
        <div className="grid g2">
          <Link href="/driver/fuel" className="btn gold block"><Icon n="fuel" s={18} /> Log fuel</Link>
          <Link href="/driver/report" className="btn ghost block"><Icon n="alert" s={18} /> Report</Link>
        </div>
      )}

      <Card title="Today" flat>
        {shift && (
          <div className="row">
            <div className="grow">
              <div className="t">Shift started</div>
              <div className="s">{when(shift.startedAt)} · odometer {shift.odoStart.toLocaleString('en-KE')} km</div>
            </div>
          </div>
        )}
        {todays.map((s) => (
          <div key={s.id} className="row">
            <div className="grow">
              <div className="t">{s.litres} L at {s.place}</div>
              <div className="s">{when(s.at)}</div>
            </div>
            <Tag tone="ok">Recorded</Tag>
          </div>
        ))}
        {!shift && todays.length === 0 && <div className="empty">Nothing yet today.</div>}
      </Card>
    </div>
  );
}
