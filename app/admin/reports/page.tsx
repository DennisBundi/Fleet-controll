'use client';
import { Loading } from '@/components/ui';
import { analyse, kes } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

export default function Reports() {
  const { data: f, loading } = useFleet();
  if (loading || !f) return <Loading />;
  const since = Date.now() - 30 * 86400000;
  const rows = f.trucks.map((t) => {
    const stops = f.fuel.filter((s) => s.truckId === t.id && new Date(s.at).getTime() > since);
    const parts = stops.map((s) => analyse(s, t.kmPerL, f.settings.fuelFlagPct));
    const km = parts.reduce((n, p) => n + p.km, 0);
    const litres = stops.reduce((n, s) => n + s.litres, 0);
    const expected = parts.reduce((n, p) => n + p.expected, 0);
    const flagged = parts.filter((p) => p.flagged).length;
    const cost = parts.filter((p) => p.flagged).reduce((n, p) => n + p.costExtra, 0);
    const d = f.drivers.find((x) => x.truckId === t.id);
    return { t, d, km, litres, expected, flagged, cost };
  });
  const total = rows.reduce((n, r) => n + r.cost, 0);

  function csv() {
    const head = ['Plate', 'Driver', 'Km', 'Litres bought', 'Litres expected', 'Flagged fill-ups', 'Extra fuel cost KES'];
    const lines = rows.map((r) => [r.t.plate, r.d?.name ?? '', r.km, r.litres, Math.round(r.expected), r.flagged, Math.round(r.cost)]);
    const body = [head, ...lines].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
    a.download = 'fleet-fuel-report-30-days.csv';
    a.click();
  }

  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">Last 30 days</div>
        <h1>Reports</h1>
      </div>
      <div className="hide-print" style={{ display: 'flex', gap: 10 }}>
        <button className="btn gold" onClick={csv}>Download CSV</button>
        <button className="btn ghost" onClick={() => window.print()}>Print</button>
      </div>
      <div className="card flat scroll-x">
        <table className="tbl">
          <thead>
            <tr><th>Truck</th><th>Driver</th><th>Km</th><th>Bought L</th><th>Expected L</th><th>Flags</th><th>Extra cost</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.t.id}>
                <td className="plate">{r.t.plate}</td>
                <td>{r.d?.name ?? ''}</td>
                <td className="num">{r.km.toLocaleString('en-KE')}</td>
                <td className="num">{r.litres}</td>
                <td className="num">{Math.round(r.expected)}</td>
                <td className="num">{r.flagged}</td>
                <td className="num">{kes(r.cost)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={6} style={{ fontWeight: 700 }}>Total extra fuel cost on flagged fill-ups</td>
              <td className="num" style={{ fontWeight: 700 }}>{kes(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
