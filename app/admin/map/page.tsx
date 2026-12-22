'use client';
import Link from 'next/link';
import { Loading } from '@/components/ui';
import { useFleet } from '@/lib/hooks';

// Schematic only. The live map uses real GPS from the driver app and a map provider, set up at go-live.
const TOWNS: Record<string, [number, number]> = {
  Nairobi: [330, 300],
  Nakuru: [250, 230],
  Eldoret: [150, 170],
  Kisumu: [90, 250],
  Mombasa: [520, 430],
  Malaba: [95, 120],
};
const LINKS: [string, string][] = [
  ['Nairobi', 'Nakuru'],
  ['Nakuru', 'Eldoret'],
  ['Eldoret', 'Malaba'],
  ['Nakuru', 'Kisumu'],
  ['Nairobi', 'Mombasa'],
];
const ROUTE_ENDS: Record<string, [string, string]> = {
  'Nairobi to Mombasa': ['Nairobi', 'Mombasa'],
  'Nakuru to Eldoret': ['Nakuru', 'Eldoret'],
  'Nairobi to Kisumu': ['Nairobi', 'Kisumu'],
  'Mombasa to Malaba': ['Mombasa', 'Malaba'],
  'Nairobi to Nakuru': ['Nairobi', 'Nakuru'],
};

export default function MapPage() {
  const { data: f, loading } = useFleet();
  if (loading || !f) return <Loading />;
  const on = f.trucks.filter((t) => t.status === 'On trip');
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">Schematic view</div>
        <h1>Map</h1>
      </div>
      <svg className="map" viewBox="0 0 620 480" role="img" aria-label="Fleet map">
        {LINKS.map(([a, b]) => (
          <line key={a + b} x1={TOWNS[a][0]} y1={TOWNS[a][1]} x2={TOWNS[b][0]} y2={TOWNS[b][1]} stroke="#49769F" strokeWidth="2" strokeDasharray="6 6" />
        ))}
        {Object.entries(TOWNS).map(([n, [x, y]]) => (
          <g key={n}>
            <circle cx={x} cy={y} r="5" fill="#001D39" />
            <text x={x + 9} y={y + 4} fontSize="13" fill="#001D39">{n}</text>
          </g>
        ))}
        {on.map((t, i) => {
          const [a, b] = ROUTE_ENDS[t.route] ?? ['Nairobi', 'Nakuru'];
          const k = ((i * 37) % 80) / 100 + 0.1;
          const x = TOWNS[a][0] + (TOWNS[b][0] - TOWNS[a][0]) * k;
          const y = TOWNS[a][1] + (TOWNS[b][1] - TOWNS[a][1]) * k;
          const off = t.offRouteKm > f.settings.offRouteKm;
          return (
            <Link key={t.id} href={`/admin/trucks/${t.id}`}>
              <circle cx={x + (off ? 14 : 0)} cy={y + (off ? 14 : 0)} r="7" fill={off ? '#B3261E' : '#F5B82E'} stroke="#001D39" strokeWidth="1.5" />
            </Link>
          );
        })}
      </svg>
      <div className="small muted">
        Gold pins are trucks on route. Red pins are trucks off route. This is a drawing for the demo. The live map shows real GPS
        positions from the driver app, using a map provider whose usage fees are paid by you.
      </div>
    </div>
  );
}
