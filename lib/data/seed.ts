import type { Driver, FuelStop, Incident, IncidentKind, Settings, Shift, Truck } from '../types';

export type Seed = {
  trucks: Truck[];
  drivers: Driver[];
  fuel: FuelStop[];
  incidents: Incident[];
  shifts: Shift[];
  settings: Settings;
};

const NAMES = [
  'Peter Mwangi', 'John Otieno', 'Samuel Kamau', 'Kevin Wekesa', 'Joseph Njoroge',
  'Brian Kiprono', 'David Odhiambo', 'Moses Mutua', 'Isaac Karanja', 'Daniel Ochieng',
  'George Maina', 'Paul Barasa', 'Simon Kimani', 'James Onyango', 'Stephen Waweru',
  'Patrick Cheruiyot', 'Martin Ndungu', 'Francis Owino', 'Anthony Gitau',
];
const SIZES: [string, number][] = [
  ['7 tonne rigid', 4.6],
  ['10 tonne rigid', 4.0],
  ['14 tonne rigid', 3.4],
  ['28 tonne tractor and trailer', 2.6],
];
const ROUTES = ['Nairobi to Mombasa', 'Nakuru to Eldoret', 'Nairobi to Kisumu', 'Mombasa to Malaba', 'Nairobi to Nakuru'];
const PLACES = ['Nakuru', 'Naivasha', 'Mombasa Road', 'Voi', 'Mtito Andei', 'Eldoret', 'Kisumu', 'Thika Road', 'Mai Mahiu', 'Machakos'];
const REPAIR = [5, 16];
const IDLE = [7, 12, 18];
// truck index -> how far above normal its latest fill-up was (percent)
const FLAG: Record<number, number> = { 9: 14, 2: 11, 14: 12 };

const INCIDENTS: [number, IncidentKind, string, string, number, number, boolean][] = [
  [9, 'Puncture', 'Mai Mahiu', 'Rear left tyre, spare fitted', 1800, 0.6, true],
  [1, 'Police stop', 'Naivasha', 'Routine check, documents fine', 0, 1.2, false],
  [3, 'Breakdown', 'Thika Road', 'Fuel pump failed, towed to depot', 14500, 3, false],
  [2, 'Puncture', 'Voi', 'Front right tyre', 2200, 4.5, false],
  [6, 'Other', 'Gilgil weighbridge', 'Waited two hours at the weighbridge', 0, 6, false],
  [11, 'Accident', 'Eldoret', 'Minor scrape at the loading bay', 6800, 9, false],
  [0, 'Puncture', 'Mtito Andei', 'Spare used', 1900, 12, false],
  [14, 'Breakdown', 'Machakos', 'Battery replaced', 5200, 16, false],
  [9, 'Police stop', 'Mombasa Road', 'Documents checked', 0, 20, false],
];

export function seed(): Seed {
  const now = Date.now();
  const trucks: Truck[] = [];
  const drivers: Driver[] = [];
  const fuel: FuelStop[] = [];
  const shifts: Shift[] = [];

  for (let i = 0; i < 19; i++) {
    const [size, kmPerL] = SIZES[i % 4];
    const plate = `K${'BCD'[i % 3]}${'ABCDEFGHJK'[i % 10]} ${100 + i * 37}${'LMNPRTUWXYZ'[i % 11]}`;
    const status = REPAIR.includes(i) ? 'In repair' : IDLE.includes(i) ? 'Idle' : 'On trip';
    const off = i === 4 || i === 11 ? 24 + i : (i * 3) % 9;
    const odometer = 120000 + i * 7300 + ((i * 911) % 900);
    trucks.push({ id: 't' + i, plate, size, status, kmPerL, odometer, route: ROUTES[i % 5], offRouteKm: off });

    drivers.push({
      id: 'd' + i,
      name: NAMES[i],
      idNumber: String(21000000 + i * 1234567).slice(0, 8),
      kraPin: i % 4 === 3 ? null : 'A00' + String(4812937 + i * 91823).slice(0, 7) + 'K',
      phone: '07' + String(11000000 + i * 3190457).slice(0, 8),
      truckId: 't' + i,
      trips: 8 + ((i * 3) % 7),
    });

    let odo = odometer;
    for (let k = 0; k < 12; k++) {
      const km = 620 + ((i * 53 + k * 97) % 180);
      const odoPrev = odo - km;
      const expected = km / kmPerL;
      let dev = (((i * 7 + k * 3) % 9) - 4) / 100;
      if (k === 0 && FLAG[i] !== undefined) dev = FLAG[i] / 100;
      else if (k >= 2 && (i + k) % 23 === 5) dev = 0.13;
      const litres = Math.round(expected * (1 + dev));
      let at: Date;
      if (k === 0) at = new Date(now - ((i % 6) + 1) * 47 * 60000);
      else {
        at = new Date(now);
        at.setHours(6 + ((i + k * 3) % 12), (i * 7) % 60, 0, 0);
        at = new Date(at.getTime() - Math.floor(k * 2.5) * 86400000);
      }
      fuel.push({
        id: `f${i}-${k}`,
        truckId: 't' + i,
        driverId: 'd' + i,
        at: at.toISOString(),
        place: PLACES[(i + k * 3) % PLACES.length],
        litres,
        pricePerL: 190 + ((k * 3 + i) % 5),
        odoPrev,
        odo,
        reviewed: k >= 2,
      });
      odo = odoPrev;
    }

    if (status === 'On trip') {
      const start = new Date(now);
      start.setHours(6, 12, 0, 0);
      shifts.push({
        id: 's' + i,
        truckId: 't' + i,
        driverId: 'd' + i,
        startedAt: new Date(Math.min(start.getTime(), now - 3600000)).toISOString(),
        odoStart: odometer - ((i * 13) % 90),
      });
    }
  }

  const incidents: Incident[] = INCIDENTS.map(([ti, kind, place, note, cost, days, open], n) => ({
    id: 'i' + n,
    truckId: 't' + ti,
    driverId: 'd' + ti,
    kind,
    at: new Date(now - days * 86400000).toISOString(),
    place,
    note,
    cost: cost || undefined,
    status: open ? 'Open' : 'Closed',
  }));

  fuel.sort((a, b) => b.at.localeCompare(a.at));
  incidents.sort((a, b) => b.at.localeCompare(a.at));

  return {
    trucks,
    drivers,
    fuel,
    incidents,
    shifts,
    settings: { fuelFlagPct: 10, offRouteKm: 15, whatsapp: true, daily: true, photos: true },
  };
}
