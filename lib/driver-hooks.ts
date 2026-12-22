'use client';
import { store } from './data';
import { useAsync } from './hooks';
import { useSession } from './session';

/** Everything the signed in driver needs: himself, his truck, today's shift and his own entries. */
export function useMe() {
  const { session } = useSession();
  const id = session?.driverId;
  return useAsync(async () => {
    if (!id) return undefined;
    const [driver, trucks, shifts, fuel, incidents] = await Promise.all([
      store.getDriver(id),
      store.getTrucks(),
      store.getShifts(),
      store.getFuelStops(),
      store.getIncidents(),
    ]);
    if (!driver) return undefined;
    const truck = trucks.find((t) => t.id === driver.truckId);
    const today = new Date().toDateString();
    const shift = shifts.find((s) => s.driverId === id && new Date(s.startedAt).toDateString() === today);
    return {
      driver,
      truck,
      shift,
      fuel: fuel.filter((s) => s.driverId === id),
      incidents: incidents.filter((i) => i.driverId === id),
    };
  }, [id]);
}
