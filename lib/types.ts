export type TruckStatus = 'On trip' | 'Idle' | 'In repair';
export type IncidentKind = 'Puncture' | 'Breakdown' | 'Police stop' | 'Accident' | 'Other';

export type Truck = {
  id: string;
  plate: string;
  size: string;
  status: TruckStatus;
  kmPerL: number; // the truck's normal fuel use, learned from its own history
  odometer: number;
  route: string;
  offRouteKm: number; // km driven outside the assigned route today
};

export type Driver = {
  id: string;
  name: string;
  idNumber: string;
  kraPin: string | null;
  phone: string;
  truckId: string | null;
  trips: number;
  photo?: string;
};

export type FuelStop = {
  id: string;
  truckId: string;
  driverId: string;
  at: string; // ISO time
  place: string;
  litres: number;
  pricePerL: number;
  odoPrev: number;
  odo: number;
  odoPhoto?: string;
  pumpPhoto?: string;
  stamp?: string; // time and GPS text printed on the photo
  reviewed?: boolean;
};

export type Incident = {
  id: string;
  truckId: string;
  driverId: string;
  kind: IncidentKind;
  at: string;
  place: string;
  note: string;
  cost?: number;
  status: 'Open' | 'Closed';
  photo?: string;
  stamp?: string;
};

export type Shift = {
  id: string;
  truckId: string;
  driverId: string;
  startedAt: string;
  odoStart: number;
  photo?: string;
  stamp?: string;
};

export type Settings = {
  fuelFlagPct: number;
  offRouteKm: number;
  whatsapp: boolean;
  daily: boolean;
  photos: boolean;
};

export type NewFuelStop = {
  truckId: string;
  driverId: string;
  place: string;
  litres: number;
  pricePerL: number;
  odoPrev: number;
  odo: number;
  odoPhoto?: string;
  pumpPhoto?: string;
  stamp?: string;
};
export type NewIncident = {
  truckId: string;
  driverId: string;
  kind: IncidentKind;
  place: string;
  note: string;
  cost?: number;
  photo?: string;
  stamp?: string;
};
export type NewShift = {
  truckId: string;
  driverId: string;
  odoStart: number;
  photo?: string;
  stamp?: string;
};
export type NewDriver = {
  name: string;
  idNumber: string;
  kraPin: string | null;
  phone: string;
  truckId: string | null;
  photo?: string;
};

/**
 * Every screen talks to the app through this one interface.
 * The demo uses the mock store (sample data). After go-live the same
 * screens use the Supabase store, with no changes to the screens.
 */
export interface Store {
  getTrucks(): Promise<Truck[]>;
  getTruck(id: string): Promise<Truck | undefined>;
  getDrivers(): Promise<Driver[]>;
  getDriver(id: string): Promise<Driver | undefined>;
  addDriver(d: NewDriver): Promise<Driver>;
  getFuelStops(): Promise<FuelStop[]>;
  getFuelStop(id: string): Promise<FuelStop | undefined>;
  submitFuelStop(f: NewFuelStop): Promise<FuelStop>;
  markReviewed(id: string): Promise<void>;
  getIncidents(): Promise<Incident[]>;
  submitIncident(i: NewIncident): Promise<Incident>;
  getShifts(): Promise<Shift[]>;
  startShift(s: NewShift): Promise<Shift>;
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  resetDemo?(): void;
}
