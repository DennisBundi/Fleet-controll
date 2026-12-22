/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Driver, FuelStop, Incident, NewDriver, NewFuelStop, NewIncident, NewShift, Settings, Shift, Store, Truck } from '../types';

/**
 * Live store. Same interface as the demo store, backed by Supabase.
 * Needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, and supabase/schema.sql applied.
 * Not yet tested against a live project: test it with 2 or 3 trucks before rollout.
 */
let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('Supabase keys are missing. See .env.example.');
    client = createClient(url, key);
  }
  return client;
}

const BUCKET = 'proofs';

async function upload(dataUrl: string | undefined, folder: string): Promise<string | undefined> {
  if (!dataUrl) return undefined;
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
  const { error } = await db().storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}
async function signed(path: string | null | undefined): Promise<string | undefined> {
  if (!path) return undefined;
  const { data } = await db().storage.from(BUCKET).createSignedUrl(path, 3600);
  return data?.signedUrl;
}

const truck = (r: any): Truck => ({
  id: r.id, plate: r.plate, size: r.size ?? '', status: r.status, kmPerL: Number(r.km_per_l),
  odometer: r.odometer, route: r.route ?? '', offRouteKm: r.off_route_km ?? 0,
});
const driver = async (r: any): Promise<Driver> => ({
  id: r.id, name: r.name, idNumber: r.id_number ?? '', kraPin: r.kra_pin, phone: r.phone ?? '',
  truckId: r.truck_id, trips: r.trips ?? 0, photo: await signed(r.photo_path),
});
const fuel = async (r: any): Promise<FuelStop> => ({
  id: r.id, truckId: r.truck_id, driverId: r.driver_id, at: r.at, place: r.place ?? '',
  litres: Number(r.litres), pricePerL: Number(r.price_per_l), odoPrev: r.odo_prev, odo: r.odo,
  odoPhoto: await signed(r.odo_photo_path), pumpPhoto: await signed(r.pump_photo_path),
  stamp: r.stamp ?? undefined, reviewed: r.reviewed,
});
const incident = async (r: any): Promise<Incident> => ({
  id: r.id, truckId: r.truck_id, driverId: r.driver_id, kind: r.kind, at: r.at, place: r.place ?? '',
  note: r.note ?? '', cost: r.cost ?? undefined, status: r.status, photo: await signed(r.photo_path),
  stamp: r.stamp ?? undefined,
});
const shift = async (r: any): Promise<Shift> => ({
  id: r.id, truckId: r.truck_id, driverId: r.driver_id, startedAt: r.started_at, odoStart: r.odo_start,
  photo: await signed(r.photo_path), stamp: r.stamp ?? undefined,
});

async function rows(table: string, order?: string): Promise<any[]> {
  let q = db().from(table).select('*');
  if (order) q = q.order(order, { ascending: false });
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export type LiveSession = { role: 'owner' | 'driver'; driverId?: string; name: string };

/** Email and password sign in for the live system. Roles come from the profiles table. */
export async function liveSignIn(email: string, password: string): Promise<LiveSession> {
  const { data, error } = await db().auth.signInWithPassword({ email, password });
  if (error || !data.user) throw new Error(error?.message ?? 'Could not sign in');
  const { data: p } = await db().from('profiles').select('role, full_name').eq('id', data.user.id).maybeSingle();
  if (!p) throw new Error('This account has no role yet. Ask the owner to add it.');
  if (p.role === 'driver') {
    const { data: d } = await db().from('drivers').select('id, name').eq('user_id', data.user.id).maybeSingle();
    return { role: 'driver', driverId: d?.id, name: d?.name ?? p.full_name ?? 'Driver' };
  }
  return { role: 'owner', name: p.full_name ?? 'Owner' };
}
export async function liveSignOut() {
  await db().auth.signOut();
}

export const supabaseStore: Store = {
  async getTrucks() { return (await rows('trucks')).map(truck); },
  async getTruck(id) {
    const { data } = await db().from('trucks').select('*').eq('id', id).maybeSingle();
    return data ? truck(data) : undefined;
  },
  async getDrivers() { return Promise.all((await rows('drivers')).map(driver)); },
  async getDriver(id) {
    const { data } = await db().from('drivers').select('*').eq('id', id).maybeSingle();
    return data ? driver(data) : undefined;
  },
  async addDriver(d: NewDriver) {
    const photo_path = await upload(d.photo, 'drivers');
    const { data, error } = await db().from('drivers').insert({
      name: d.name, id_number: d.idNumber, kra_pin: d.kraPin, phone: d.phone, truck_id: d.truckId, photo_path,
    }).select('*').single();
    if (error) throw error;
    return driver(data);
  },
  async getFuelStops() { return Promise.all((await rows('fuel_stops', 'at')).map(fuel)); },
  async getFuelStop(id) {
    const { data } = await db().from('fuel_stops').select('*').eq('id', id).maybeSingle();
    return data ? fuel(data) : undefined;
  },
  async submitFuelStop(f: NewFuelStop) {
    const odo_photo_path = await upload(f.odoPhoto, 'odometer');
    const pump_photo_path = await upload(f.pumpPhoto, 'pump');
    const { data, error } = await db().from('fuel_stops').insert({
      truck_id: f.truckId, driver_id: f.driverId, place: f.place, litres: f.litres, price_per_l: f.pricePerL,
      odo_prev: f.odoPrev, odo: f.odo, odo_photo_path, pump_photo_path, stamp: f.stamp,
    }).select('*').single();
    if (error) throw error;
    await db().from('trucks').update({ odometer: f.odo }).eq('id', f.truckId);
    return fuel(data);
  },
  async markReviewed(id) {
    const { error } = await db().from('fuel_stops').update({ reviewed: true }).eq('id', id);
    if (error) throw error;
  },
  async getIncidents() { return Promise.all((await rows('incidents', 'at')).map(incident)); },
  async submitIncident(i: NewIncident) {
    const photo_path = await upload(i.photo, 'incidents');
    const { data, error } = await db().from('incidents').insert({
      truck_id: i.truckId, driver_id: i.driverId, kind: i.kind, place: i.place, note: i.note, cost: i.cost,
      photo_path, stamp: i.stamp,
    }).select('*').single();
    if (error) throw error;
    return incident(data);
  },
  async getShifts() { return Promise.all((await rows('shifts', 'started_at')).map(shift)); },
  async startShift(s: NewShift) {
    const photo_path = await upload(s.photo, 'shifts');
    const { data, error } = await db().from('shifts').insert({
      truck_id: s.truckId, driver_id: s.driverId, odo_start: s.odoStart, photo_path, stamp: s.stamp,
    }).select('*').single();
    if (error) throw error;
    return shift(data);
  },
  async getSettings(): Promise<Settings> {
    const { data } = await db().from('settings').select('*').eq('id', 1).maybeSingle();
    return {
      fuelFlagPct: Number(data?.fuel_flag_pct ?? 10), offRouteKm: data?.off_route_km ?? 15,
      whatsapp: data?.whatsapp ?? true, daily: data?.daily ?? true, photos: data?.photos ?? true,
    };
  },
  async saveSettings(s) {
    const { error } = await db().from('settings').upsert({
      id: 1, fuel_flag_pct: s.fuelFlagPct, off_route_km: s.offRouteKm, whatsapp: s.whatsapp, daily: s.daily, photos: s.photos,
    });
    if (error) throw error;
  },
};
