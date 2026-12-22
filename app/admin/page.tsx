'use client';
import Link from 'next/link';
import { Avatar, Kpi, Loading, Tag, statusTone } from '@/components/ui';
import { analyse, kes, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

export default function Dashboard() {
  const { data: f, loading } = useFleet();
  if (loading || !f) return <Loading />;

  const truck = (id: string) => f.trucks.find((t) => t.id === id)!;
  const driverOf = (tid: string) => f.drivers.find((d) => d.truckId === tid);
  const month = Date.now() - 30 * 86400000;
  const checked = f.fuel
    .filter((s) => truck(s.truckId))
    .map((s) => ({ s, a: analyse(s, truck(s.truckId).kmPerL, f.settings.fuelFlagPct) }));
  const flagged = checked.filter((c) => c.a.flagged);
  const toReview = flagged.filter((c) => !c.s.reviewed);
  const lost = flagged.filter((c) => new Date(c.s.at).getTime() > month).reduce((n, c) => n + c.a.costExtra, 0);
  const onTrip = f.trucks.filter((t) => t.status === 'On trip').length;
  const off = f.trucks.filter((t) => t.offRouteKm > f.settings.offRouteKm).sort((a, b) => b.offRouteKm - a.offRouteKm);
  const openInc = f.incidents.filter((i) => i.status === 'Open');
  const hour = new Date().getHours();

  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, Andrew</div>
        <h1>Your fleet today</h1>
      </div>

      <div className="grid g4">
        <Kpi v={`${onTrip}/${f.trucks.length}`} l="Trucks on trip" />
        <Kpi v={toReview.length} l="Fuel flags to review" bad={toReview.length > 0} />
        <Kpi v={off.length} l={`Off route over ${f.settings.offRouteKm} km`} bad={off.length > 0} />
        <Kpi v={openInc.length} l="Open incidents" />
      </div>

      <div className="card">
        <div className="eyebrow">Last 30 days</div>
        <div className="kpi" style={{ border: 0, padding: '6px 0 0' }}>
          <div className="v num">{kes(lost)}</div>
          <div className="l">Fuel bought above what the distance explains, on flagged fill-ups</div>
        </div>
      </div>

      <div className="grid g2 cards">
        <div className="card">
          <h3>Fuel to review</h3>
          {toReview.length === 0 && <div className="empty">Nothing waiting.</div>}
          {toReview.slice(0, 5).map(({ s, a }) => (
            <Link key={s.id} href={`/admin/fuel/${s.id}`} className="row">
              <div className="grow">
                <div className="t plate">{truck(s.truckId).plate}</div>
                <div className="s">
                  {driverOf(s.truckId)?.name ?? 'No driver'} · {when(s.at)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Tag tone="bad">+{a.pct.toFixed(0)}%</Tag>
                <div className="s num">{Math.round(a.extra)} L extra</div>
              </div>
            </Link>
          ))}
          <div style={{ marginTop: 10 }}>
            <Link href="/admin/fuel" className="small" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Open the fuel check
            </Link>
          </div>
        </div>

        <div className="card">
          <h3>Added miles today</h3>
          {off.length === 0 && <div className="empty">All trucks are on route.</div>}
          {off.slice(0, 5).map((t) => (
            <Link key={t.id} href={`/admin/trucks/${t.id}`} className="row">
              <div className="grow">
                <div className="t plate">{t.plate}</div>
                <div className="s">
                  {driverOf(t.id)?.name ?? 'No driver'} · {t.route}
                </div>
              </div>
              <Tag tone="bad">+{t.offRouteKm} km</Tag>
            </Link>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Fleet</h3>
        {f.trucks.slice(0, 8).map((t) => {
          const d = driverOf(t.id);
          return (
            <Link key={t.id} href={`/admin/trucks/${t.id}`} className="row">
              <Avatar name={d?.name ?? '?'} photo={d?.photo} />
              <div className="grow">
                <div className="t plate">{t.plate}</div>
                <div className="s">{d?.name ?? 'No driver'}</div>
              </div>
              <Tag tone={statusTone(t.status)}>{t.status}</Tag>
            </Link>
          );
        })}
        <div style={{ marginTop: 10 }}>
          <Link href="/admin/trucks" className="small" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            All {f.trucks.length} trucks
          </Link>
        </div>
      </div>
    </div>
  );
}
