'use client';
import { useCallback, useEffect, useState } from 'react';
import { store } from './data';
import type { Driver, FuelStop, Incident, Settings, Shift, Truck } from './types';

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    fn()
      .then((d) => {
        if (live) {
          setData(d);
          setError(null);
        }
      })
      .catch((e) => live && setError(String(e?.message ?? e)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  return { data, loading, error, reload };
}

export type Fleet = {
  trucks: Truck[];
  drivers: Driver[];
  fuel: FuelStop[];
  incidents: Incident[];
  shifts: Shift[];
  settings: Settings;
};

/** Loads everything the owner screens need in one go. */
export function useFleet() {
  return useAsync<Fleet>(async () => {
    const [trucks, drivers, fuel, incidents, shifts, settings] = await Promise.all([
      store.getTrucks(),
      store.getDrivers(),
      store.getFuelStops(),
      store.getIncidents(),
      store.getShifts(),
      store.getSettings(),
    ]);
    return { trucks, drivers, fuel, incidents, shifts, settings };
  });
}
