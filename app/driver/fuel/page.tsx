'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loading, PhotoCapture } from '@/components/ui';
import { store } from '@/lib/data';
import { useMe } from '@/lib/driver-hooks';

export default function LogFuel() {
  const { data: me, loading } = useMe();
  const router = useRouter();
  const [odo, setOdo] = useState('');
  const [litres, setLitres] = useState('');
  const [price, setPrice] = useState('193');
  const [place, setPlace] = useState('');
  const [odoPhoto, setOdoPhoto] = useState<string | undefined>();
  const [pumpPhoto, setPumpPhoto] = useState<string | undefined>();
  const [stamp, setStamp] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (loading) return <Loading />;
  if (!me?.truck) return <div className="empty">No truck assigned.</div>;
  const { driver, truck } = me;

  if (done)
    return (
      <div className="stack">
        <div className="page-h"><h1>Recorded</h1></div>
        <div className="result">
          <div className="big">Thank you</div>
          <div className="small" style={{ marginTop: 6 }}>Your fuel entry was saved with the time and place.</div>
        </div>
        <button className="btn gold block" onClick={() => router.push('/driver')}>Back to today</button>
      </div>
    );

  const ok = Number(odo) > truck.odometer - 1 && Number(litres) > 0 && Number(price) > 0 && place.trim() && odoPhoto && pumpPhoto;
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">{truck.plate}</div>
        <h1>Log fuel</h1>
      </div>
      <PhotoCapture label="1. Photo of the odometer" kind="odometer" value={odoPhoto} stamp={stamp} onChange={(i, s) => { setOdoPhoto(i); setStamp(s); }} />
      <label className="field">
        <span>Odometer reading (km)</span>
        <input className="input" inputMode="numeric" value={odo} onChange={(e) => setOdo(e.target.value)} placeholder={String(truck.odometer)} />
      </label>
      <PhotoCapture label="2. Photo of the pump" kind="pump" value={pumpPhoto} stamp={stamp} onChange={(i, s) => { setPumpPhoto(i); setStamp(s); }} />
      <div className="grid g2">
        <label className="field"><span>Litres</span><input className="input" inputMode="decimal" value={litres} onChange={(e) => setLitres(e.target.value)} /></label>
        <label className="field"><span>Price per litre</span><input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      </div>
      <label className="field"><span>Station or town</span><input className="input" value={place} onChange={(e) => setPlace(e.target.value)} /></label>
      <button
        className="btn gold block"
        disabled={!ok || busy}
        onClick={async () => {
          setBusy(true);
          await store.submitFuelStop({
            truckId: truck.id,
            driverId: driver.id,
            place: place.trim(),
            litres: Number(litres),
            pricePerL: Number(price),
            odoPrev: truck.odometer,
            odo: Number(odo),
            odoPhoto,
            pumpPhoto,
            stamp,
          });
          setDone(true);
        }}
      >
        {busy ? 'Saving...' : 'Save fuel entry'}
      </button>
      {!ok && <div className="small muted">Both photos, the odometer (not lower than {truck.odometer.toLocaleString('en-KE')} km), litres and place are needed.</div>}
    </div>
  );
}
