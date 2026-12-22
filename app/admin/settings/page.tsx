'use client';
import { useEffect, useState } from 'react';
import { Loading, Toggle, useToast } from '@/components/ui';
import { store } from '@/lib/data';
import { useAsync } from '@/lib/hooks';
import type { Settings } from '@/lib/types';

export default function SettingsPage() {
  const { data, loading } = useAsync(() => store.getSettings(), []);
  const [s, setS] = useState<Settings | null>(null);
  const toast = useToast();
  useEffect(() => {
    if (data) setS(data);
  }, [data]);
  if (loading || !s) return <Loading />;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });

  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <div className="page-h">
        <div className="eyebrow">You decide what counts as a problem</div>
        <h1>Settings</h1>
      </div>
      <div className="card">
        <h3>Limits</h3>
        <label className="field">
          <span>Flag a fill-up when fuel is above normal by (%)</span>
          <input className="input" type="number" min={1} max={50} value={s.fuelFlagPct} onChange={(e) => set('fuelFlagPct', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Flag a truck when it is off route by more than (km)</span>
          <input className="input" type="number" min={1} max={200} value={s.offRouteKm} onChange={(e) => set('offRouteKm', Number(e.target.value))} />
        </label>
      </div>
      <div className="card">
        <h3>Alerts and rules</h3>
        <div className="row">
          <div className="grow"><div className="t">WhatsApp alert on a flag</div><div className="s">Needs a WhatsApp Business account at go-live</div></div>
          <Toggle on={s.whatsapp} onChange={(v) => set('whatsapp', v)} />
        </div>
        <div className="row">
          <div className="grow"><div className="t">Daily summary</div><div className="s">One message each evening</div></div>
          <Toggle on={s.daily} onChange={(v) => set('daily', v)} />
        </div>
        <div className="row">
          <div className="grow"><div className="t">Photo required on every entry</div><div className="s">Odometer and pump</div></div>
          <Toggle on={s.photos} onChange={(v) => set('photos', v)} />
        </div>
      </div>
      <button
        className="btn gold"
        onClick={async () => {
          await store.saveSettings(s);
          toast.show('Settings saved');
        }}
      >
        Save settings
      </button>
      {toast.node}
    </div>
  );
}
