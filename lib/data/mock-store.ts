import type {
  Driver, FuelStop, Incident, NewDriver, NewFuelStop, NewIncident, NewShift, Settings, Shift, Store,
} from '../types';
import { seed, type Seed } from './seed';

// Demo store: sample data, plus anything the visitor adds, kept on their own device only.
const KEY = 'fc.demo.v1';
type Added = {
  drivers: Driver[];
  fuel: FuelStop[];
  incidents: Incident[];
  shifts: Shift[];
  reviewed: string[];
  settings?: Settings;
};
let state: Seed | null = null;
let added: Added = { drivers: [], fuel: [], incidents: [], shifts: [], reviewed: [] };

function init(): Seed {
  if (state) return state;
  const s = seed();
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) added = { ...added, ...JSON.parse(raw) };
    } catch {}
  }
  s.drivers.push(...added.drivers);
  s.fuel.unshift(...added.fuel);
  s.incidents.unshift(...added.incidents);
  s.shifts.unshift(...added.shifts);
  s.fuel.forEach((f) => {
    if (added.reviewed.includes(f.id)) f.reviewed = true;
  });
  if (added.settings) s.settings = added.settings;
  state = s;
  return s;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(added));
  } catch {
    // storage full or blocked: the demo still works for this visit
  }
}

const delay = <T,>(v: T) => Promise.resolve(v);
const uid = (p: string) => p + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);

export const mockStore: Store = {
  getTrucks: () => delay([...init().trucks]),
  getTruck: (id) => delay(init().trucks.find((t) => t.id === id)),
  getDrivers: () => delay([...init().drivers]),
  getDriver: (id) => delay(init().drivers.find((d) => d.id === id)),
  async addDriver(d: NewDriver) {
    const s = init();
    const driver: Driver = { id: uid('d'), ...d, trips: 0 };
    s.drivers.push(driver);
    added.drivers.push(driver);
    save();
    return driver;
  },
  getFuelStops: () => delay([...init().fuel]),
  getFuelStop: (id) => delay(init().fuel.find((f) => f.id === id)),
  async submitFuelStop(f: NewFuelStop) {
    const s = init();
    const stop: FuelStop = { id: uid('f'), at: new Date().toISOString(), ...f };
    s.fuel.unshift(stop);
    added.fuel.unshift(stop);
    const t = s.trucks.find((x) => x.id === f.truckId);
    if (t) t.odometer = Math.max(t.odometer, f.odo);
    save();
    return stop;
  },
  async markReviewed(id) {
    const s = init();
    const f = s.fuel.find((x) => x.id === id);
    if (f) f.reviewed = true;
    if (!added.reviewed.includes(id)) added.reviewed.push(id);
    save();
  },
  getIncidents: () => delay([...init().incidents]),
  async submitIncident(i: NewIncident) {
    const s = init();
    const inc: Incident = { id: uid('i'), at: new Date().toISOString(), status: 'Open', ...i };
    s.incidents.unshift(inc);
    added.incidents.unshift(inc);
    save();
    return inc;
  },
  getShifts: () => delay([...init().shifts]),
  async startShift(sh: NewShift) {
    const s = init();
    const shift: Shift = { id: uid('s'), startedAt: new Date().toISOString(), ...sh };
    s.shifts.unshift(shift);
    added.shifts.unshift(shift);
    const t = s.trucks.find((x) => x.id === sh.truckId);
    if (t) {
      t.odometer = Math.max(t.odometer, sh.odoStart);
      t.status = 'On trip';
    }
    save();
    return shift;
  },
  getSettings: () => delay({ ...init().settings }),
  async saveSettings(st) {
    init().settings = st;
    added.settings = st;
    save();
  },
  resetDemo() {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem('fc.session.v1');
    } catch {}
    state = null;
    added = { drivers: [], fuel: [], incidents: [], shifts: [], reviewed: [] };
  },
};
