'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { initials } from '@/lib/fuel';
import { fileToDataUrl, getPosition, samplePhoto, stampImage, stampText, type SampleKind } from '@/lib/photo';

const P: Record<string, string> = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z',
  truck: 'M2 7h12v9H2zM14 10h4l3 3v3h-7zM6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3.5 3-5 7-5s7 1.5 7 5M17 5a3 3 0 010 6M19 15c2 .6 3 2 3 4',
  fuel: 'M5 21V5a2 2 0 012-2h6a2 2 0 012 2v16M5 21h10M15 9h2a2 2 0 012 2v6a1.5 1.5 0 003 0V9l-3-3M7 8h6',
  alert: 'M12 3l10 18H2zM12 10v5M12 18v.5',
  map: 'M9 4l6 2 6-2v14l-6 2-6-2-6 2V6zM9 4v14M15 6v14',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  cog: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 .5-1.5-1.2L15 4h-4l-.5 2.3L9 7.5 7 7l-2 4 2 1v0l-2 1 2 4 2-.5 1.5 1.2L11 20h4l.5-2.3 1.5-1.2 2 .5 2-4z',
  camera: 'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  check: 'M4 12l5 5L20 6',
  back: 'M15 5l-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  logout: 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  wa: 'M4 20l1.3-4.2A8 8 0 1112 20a8 8 0 01-3.8-1zM9 9c0 3 3 6 6 6l1-2-2-1-1 .8c-1-.4-2-1.4-2.4-2.4L11 9.5 10 7.5z',
};
export function Icon({ n, s = 20 }: { n: string; s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={P[n] ?? ''} />
    </svg>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: 'ok' | 'bad' | 'gold' | 'idle' }) {
  return <span className={'tag ' + (tone ?? '')}>{children}</span>;
}
export const statusTone = (s: string) => (s === 'On trip' ? 'ok' : s === 'In repair' ? 'bad' : 'idle');

export function Kpi({ v, l, bad }: { v: ReactNode; l: string; bad?: boolean }) {
  return (
    <div className={'kpi' + (bad ? ' bad' : '')}>
      <div className="v num">{v}</div>
      <div className="l">{l}</div>
    </div>
  );
}
export function Card({ title, children, flat }: { title?: string; children: ReactNode; flat?: boolean }) {
  return (
    <div className={'card' + (flat ? ' flat' : '')}>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}
export function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="kv">
      <span>{k}</span>
      <span style={{ textAlign: 'right' }}>{v}</span>
    </div>
  );
}
export function Avatar({ name, photo, xl }: { name: string; photo?: string; xl?: boolean }) {
  return <div className={'av' + (xl ? ' xl' : '')}>{photo ? <img src={photo} alt={name} /> : initials(name)}</div>;
}
export function Back({ href, label = 'Back' }: { href: string; label?: string }) {
  return (
    <Link href={href} className="back">
      <Icon n="back" s={16} /> {label}
    </Link>
  );
}
export function Chips<T extends string>({ items, value, onChange }: { items: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="chips">
      {items.map((i) => (
        <button key={i} className={'chip' + (i === value ? ' on' : '')} onClick={() => onChange(i)}>
          {i}
        </button>
      ))}
    </div>
  );
}
export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={on} className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} />;
}
export function Loading() {
  return <div className="empty">Loading...</div>;
}

export function useToast() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  return { show: setMsg, node: msg ? <div className="toast">{msg}</div> : null };
}

/** Camera capture. On a phone it opens the camera. On a computer, "Use sample photo" stands in. */
export function PhotoCapture({
  label,
  kind,
  value,
  stamp,
  onChange,
}: {
  label: string;
  kind: SampleKind;
  value?: string;
  stamp?: string;
  onChange: (img: string, stamp: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function handle(src: string) {
    setBusy(true);
    try {
      const pos = await getPosition();
      const text = stampText(pos);
      onChange(await stampImage(src, text), text);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="photo">
      <div className="lbl">{label}</div>
      {value && <img src={value} alt={label} />}
      <div className="acts">
        <button type="button" className="btn sm" disabled={busy} onClick={() => ref.current?.click()}>
          <Icon n="camera" s={16} /> {value ? 'Retake' : 'Take photo'}
        </button>
        <button type="button" className="btn sm ghost" disabled={busy} onClick={() => handle(samplePhoto(kind))}>
          Use sample photo
        </button>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) await handle(await fileToDataUrl(f));
          e.target.value = '';
        }}
      />
      <div className="st">{busy ? 'Adding time and location...' : stamp ? 'Stamped: ' + stamp : 'Time and GPS are added to every photo.'}</div>
    </div>
  );
}

export function TruckArt({ width = 200, label }: { width?: number; label?: string }) {
  return (
    <svg width={width} viewBox="0 0 220 90" role="img" aria-label={label ?? 'Truck'}>
      <rect x="4" y="14" width="140" height="50" fill="#0A4174" />
      <rect x="4" y="52" width="140" height="5" fill="#F5B82E" />
      <path d="M148 28h32l24 22v14h-56z" fill="#001D39" />
      <path d="M156 34h22l14 15h-36z" fill="#BDD8E9" />
      <rect x="0" y="64" width="204" height="5" fill="#49769F" />
      {[36, 112, 172].map((x) => (
        <g key={x}>
          <circle cx={x} cy="72" r="12" fill="#001D39" />
          <circle cx={x} cy="72" r="5" fill="#BDD8E9" />
        </g>
      ))}
    </svg>
  );
}

/** A truck that drives along the bottom of the page as the visitor scrolls. */
export function ScrollTruck() {
  const tr = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = () => {
      const el = tr.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const x = p * (window.innerWidth - 150);
      el.style.transform = `translateX(${x}px)`;
    };
    move();
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', move);
    return () => {
      window.removeEventListener('scroll', move);
      window.removeEventListener('resize', move);
    };
  }, []);
  return (
    <div className="road" aria-hidden>
      <div className="line" />
      <div className="tr" ref={tr}>
        <TruckArt width={140} />
      </div>
    </div>
  );
}
