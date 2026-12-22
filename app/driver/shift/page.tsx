'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loading, PhotoCapture } from '@/components/ui';
import { store } from '@/lib/data';
import { useMe } from '@/lib/driver-hooks';
import { when } from '@/lib/fuel';

export default function StartShift() {
  const { data: me, loading } = useMe();
  const router = useRouter();
  const [odo, setOdo] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [stamp, setStamp] = useState('');
  const [busy, setBusy] = useState(false);
  if (loading) return <Loading />;
  if (!me?.truck) return <div className="empty">No truck assigned.</div>;
  const { driver, truck, shift } = me;

  if (shift)
    return (
      <div className="stack">
        <div className="page-h"><h1>Shift started</h1></div>
        <div className="result">
          <div className="big">All set</div>
          <div className="small" style={{ marginTop: 6 }}>
            Started {when(shift.startedAt)} at {shift.odoStart.toLocaleString('en-KE')} km.
          </div>
        </div>
        <button className="btn gold block" onClick={() => router.push('/driver')}>Back to today</button>
      </div>
    );

  const ok = Number(odo) > 0 && photo;
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">{truck.plate}</div>
        <h1>Start shift</h1>
      </div>
      <PhotoCapture label="Photo of the odometer" kind="odometer" value={photo} stamp={stamp} onChange={(i, s) => { setPhoto(i); setStamp(s); }} />
      <label className="field">
        <span>Odometer reading (km)</span>
        <input className="input" inputMode="numeric" value={odo} onChange={(e) => setOdo(e.target.value)} placeholder={String(truck.odometer)} />
      </label>
      <button
        className="btn gold block"
        disabled={!ok || busy}
        onClick={async () => {
          setBusy(true);
          await store.startShift({ truckId: truck.id, driverId: driver.id, odoStart: Number(odo), photo, stamp });
          router.push('/driver');
        }}
      >
        {busy ? 'Saving...' : 'Start shift'}
      </button>
      {!ok && <div className="small muted">A photo and the reading are both needed.</div>}
    </div>
  );
}
