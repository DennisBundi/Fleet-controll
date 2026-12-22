'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Back, Loading, PhotoCapture } from '@/components/ui';
import { store } from '@/lib/data';
import { useFleet } from '@/lib/hooks';

export default function NewDriver() {
  const router = useRouter();
  const { data: f, loading } = useFleet();
  const [name, setName] = useState('');
  const [idNumber, setId] = useState('');
  const [kra, setKra] = useState('');
  const [phone, setPhone] = useState('');
  const [truckId, setTruck] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [stamp, setStamp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (loading || !f) return <Loading />;
  const free = f.trucks.filter((t) => !f.drivers.some((d) => d.truckId === t.id));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const d = await store.addDriver({
        name: name.trim(),
        idNumber: idNumber.trim(),
        kraPin: kra.trim() || null,
        phone: phone.trim(),
        truckId: truckId || null,
        photo,
      });
      router.push(`/admin/drivers/${d.id}`);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not save');
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={save} style={{ maxWidth: 520 }}>
      <Back href="/admin/drivers" label="Drivers" />
      <div className="page-h">
        <h1>New driver</h1>
      </div>
      <PhotoCapture label="Driver photo" kind="driver" value={photo} stamp={stamp} onChange={(i, s) => { setPhoto(i); setStamp(s); }} />
      <label className="field"><span>Full name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></label>
      <label className="field"><span>ID number</span><input className="input" inputMode="numeric" value={idNumber} onChange={(e) => setId(e.target.value)} required /></label>
      <label className="field"><span>KRA PIN (leave empty if none)</span><input className="input" value={kra} onChange={(e) => setKra(e.target.value.toUpperCase())} /></label>
      <label className="field"><span>Phone</span><input className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
      <label className="field">
        <span>Assign a truck</span>
        <select className="input" value={truckId} onChange={(e) => setTruck(e.target.value)}>
          <option value="">No truck yet</option>
          {free.map((t) => <option key={t.id} value={t.id}>{t.plate} · {t.size}</option>)}
        </select>
      </label>
      {err && <div className="alert-box">{err}</div>}
      <button className="btn gold block" disabled={busy}>{busy ? 'Saving...' : 'Save driver'}</button>
    </form>
  );
}
