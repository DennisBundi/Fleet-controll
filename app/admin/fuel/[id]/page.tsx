'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { samplePhoto, stampImage, stampText } from '@/lib/photo';
import { Back, Card, KV, Loading, Tag, useToast } from '@/components/ui';
import { store } from '@/lib/data';
import { analyse, kes, when } from '@/lib/fuel';
import { useFleet } from '@/lib/hooks';

/** Sample entries have no real photo, so draw a stamped stand in. Real entries show the driver's photo. */
function Proof({ src, kind, at }: { src?: string; kind: 'odometer' | 'pump'; at: string }) {
  const [img, setImg] = useState<string | undefined>(src);
  useEffect(() => {
    if (src) return setImg(src);
    let live = true;
    stampImage(samplePhoto(kind), stampText({ lat: -0.30311, lng: 36.08, acc: 10 }, new Date(at))).then((u) => live && setImg(u));
    return () => {
      live = false;
    };
  }, [src, kind, at]);
  return img ? <img src={img} alt={kind} /> : <div className="empty">Loading...</div>;
}

export default function FuelDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: f, loading, reload } = useFleet();
  const toast = useToast();
  if (loading || !f) return <Loading />;
  const s = f.fuel.find((x) => x.id === id);
  if (!s) return <div className="empty">Entry not found.</div>;
  const t = f.trucks.find((x) => x.id === s.truckId)!;
  const d = f.drivers.find((x) => x.id === s.driverId);
  const a = analyse(s, t.kmPerL, f.settings.fuelFlagPct);
  const phone = d?.phone.replace(/\D/g, '').replace(/^0/, '254');
  const text = encodeURIComponent(
    `Hello ${d?.name.split(' ')[0] ?? ''}, the fuel on ${t.plate} (${s.litres} L at ${s.place}, ${when(s.at)}) looks high for ${a.km} km. Please explain.`,
  );

  return (
    <div className="stack">
      <Back href="/admin/fuel" label="Fuel check" />
      <div className="page-h">
        <div className="eyebrow">{when(s.at)}</div>
        <h1>
          <span className="plate">{t.plate}</span>
        </h1>
      </div>

      <div className={'result' + (a.flagged ? ' bad' : '')}>
        <div className="big num">{a.flagged ? `+${a.pct.toFixed(0)}% above normal` : 'Looks normal'}</div>
        <div className="small" style={{ marginTop: 6 }}>
          {a.km} km at {t.kmPerL} km/L should use about {Math.round(a.expected)} L. The driver bought {s.litres} L.
          {a.flagged ? ` That is ${Math.round(a.extra)} L extra, about ${kes(a.costExtra)}.` : ''}
        </div>
      </div>

      <div className="grid g2 cards">
        <Card title="Odometer photo" flat>
          <Proof src={s.odoPhoto} kind="odometer" at={s.at} />
        </Card>
        <Card title="Pump photo" flat>
          <Proof src={s.pumpPhoto} kind="pump" at={s.at} />
        </Card>
      </div>
      {s.stamp && <div className="small muted">Photo stamp: {s.stamp}</div>}

      <Card title="Details" flat>
        <KV k="Driver" v={d?.name ?? 'Unknown'} />
        <KV k="Place" v={s.place} />
        <KV k="Odometer before" v={s.odoPrev.toLocaleString('en-KE') + ' km'} />
        <KV k="Odometer now" v={s.odo.toLocaleString('en-KE') + ' km'} />
        <KV k="Distance" v={a.km + ' km'} />
        <KV k="Litres bought" v={s.litres + ' L'} />
        <KV k="Price" v={`${kes(s.pricePerL)} per L, ${kes(s.litres * s.pricePerL)} total`} />
        <KV k="Status" v={s.reviewed ? <Tag tone="ok">Reviewed</Tag> : a.flagged ? <Tag tone="gold">To review</Tag> : <Tag>No action</Tag>} />
      </Card>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {!s.reviewed && (
          <button
            className="btn gold"
            onClick={async () => {
              await store.markReviewed(s.id);
              toast.show('Marked as reviewed');
              reload();
            }}
          >
            Mark as reviewed
          </button>
        )}
        {phone && (
          <a className="btn ghost" href={`https://wa.me/${phone}?text=${text}`} target="_blank" rel="noreferrer">
            Ask the driver on WhatsApp
          </a>
        )}
      </div>
      {toast.node}
    </div>
  );
}
