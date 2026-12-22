export type FuelInput = { odoPrev: number; odo: number; litres: number; pricePerL: number };

/** The fuel check: compare litres bought with what the distance explains. */
export function analyse(s: FuelInput, kmPerL: number, flagPct = 10) {
  const km = Math.max(0, s.odo - s.odoPrev);
  const expected = kmPerL > 0 ? km / kmPerL : 0;
  const extra = s.litres - expected;
  const pct = expected > 0 ? (extra / expected) * 100 : 0;
  return {
    km,
    expected,
    extra,
    pct,
    flagged: pct > flagPct,
    costExtra: Math.max(0, extra) * s.pricePerL,
    actualKmPerL: s.litres > 0 ? km / s.litres : 0,
    range: Math.round(s.litres * kmPerL),
  };
}

export const kes = (n: number) => 'KES ' + Math.round(n).toLocaleString('en-KE');

export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-KE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const initials = (name: string) =>
  name
    .split(' ')
    .map((x) => x[0])
    .slice(0, 2)
    .join('');
