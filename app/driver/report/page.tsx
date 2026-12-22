'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Chips, Loading, PhotoCapture } from '@/components/ui';
import { store } from '@/lib/data';
import { useMe } from '@/lib/driver-hooks';
import type { IncidentKind } from '@/lib/types';

const KINDS: readonly IncidentKind[] = ['Puncture', 'Breakdown', 'Police stop', 'Accident', 'Other'];

export default function Report() {
  const { data: me, loading } = useMe();
  const router = useRouter();
  const [kind, setKind] = useState<IncidentKind>('Puncture');
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');
  const [cost, setCost] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [stamp, setStamp] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (loading) return <Loading />;
  if (!me?.truck) return <div className="empty">No truck assigned.</div>;
  const { driver, truck } = me;

  if (done)
    return (
      <div className="stack">
        <div className="page-h"><h1>Report sent</h1></div>
        <div className="result">
          <div className="big">Andrew can see it now</div>
          <div className="small" style={{ marginTop: 6 }}>Saved with the photo, time and place.</div>
        </div>
        <button className="btn gold block" onClick={() => router.push('/driver')}>Back to today</button>
      </div>
    );

  const ok = place.trim() && photo;
  return (
    <div className="stack">
      <div className="page-h">
        <div className="eyebrow">{truck.plate}</div>
        <h1>Report a problem</h1>
      </div>
      <Chips items={KINDS} value={kind} onChange={setKind} />
      <PhotoCapture label="Photo of the problem" kind="incident" value={photo} stamp={stamp} onChange={(i, s) => { setPhoto(i); setStamp(s); }} />
      <label className="field"><span>Where are you</span><input className="input" value={place} onChange={(e) => setPlace(e.target.value)} /></label>
      <label className="field"><span>What happened</span><textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <label className="field"><span>Cost so far in KES (if any)</span><input className="input" inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value)} /></label>
      <button
        className="btn gold block"
        disabled={!ok || busy}
        onClick={async () => {
          setBusy(true);
          await store.submitIncident({
            truckId: truck.id,
            driverId: driver.id,
            kind,
            place: place.trim(),
            note: note.trim(),
            cost: cost ? Number(cost) : undefined,
            photo,
            stamp,
          });
          setDone(true);
        }}
      >
        {busy ? 'Sending...' : 'Send report'}
      </button>
      {!ok && <div className="small muted">A photo and the place are needed.</div>}
    </div>
  );
}
