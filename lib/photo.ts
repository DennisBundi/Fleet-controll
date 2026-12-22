// Camera, GPS and photo stamping. Runs in the browser only.
export type Pos = { lat: number; lng: number; acc: number } | null;

export function getPosition(timeout = 6000): Promise<Pos> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout, maximumAge: 30000 },
    );
  });
}

export function stampText(pos: Pos, d = new Date()): string {
  const t = d.toLocaleString('en-KE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const g = pos ? `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` : 'GPS not available';
  return `${t} | ${g}`;
}

export function fileToDataUrl(f: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(f);
  });
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
}

/** Shrinks the photo and prints the time and GPS on it, so the proof cannot be separated from its details. */
export async function stampImage(src: string, text: string, maxW = 1000): Promise<string> {
  const img = await load(src);
  const k = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * k);
  const h = Math.round(img.height * k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0, w, h);
  const bar = Math.max(30, Math.round(h * 0.07));
  g.fillStyle = 'rgba(0,29,57,.82)';
  g.fillRect(0, h - bar, w, bar);
  g.fillStyle = '#F5B82E';
  g.fillRect(0, h - bar, w, 2);
  g.fillStyle = '#fff';
  g.font = `${Math.round(bar * 0.42)}px sans-serif`;
  g.textBaseline = 'middle';
  g.fillText(text, 12, h - bar / 2 + 1, w - 24);
  return c.toDataURL('image/jpeg', 0.8);
}

export type SampleKind = 'odometer' | 'pump' | 'incident' | 'driver';

/** A drawn stand in photo, for people trying the demo on a computer with no camera. */
export function samplePhoto(kind: SampleKind): string {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 600;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, 0, 600);
  bg.addColorStop(0, '#0A4174');
  bg.addColorStop(1, '#001D39');
  g.fillStyle = bg;
  g.fillRect(0, 0, 800, 600);
  g.strokeStyle = 'rgba(189,216,233,.5)';
  g.fillStyle = 'rgba(189,216,233,.12)';
  g.lineWidth = 3;
  if (kind === 'odometer') {
    g.fillRect(120, 210, 560, 150);
    g.strokeRect(120, 210, 560, 150);
    g.fillStyle = '#F5B82E';
    g.font = '88px monospace';
    g.fillText('0 0 0 0 0 0', 170, 310);
  } else if (kind === 'pump') {
    g.fillRect(260, 120, 280, 360);
    g.strokeRect(260, 120, 280, 360);
    g.fillStyle = '#F5B82E';
    g.fillRect(290, 160, 220, 90);
    g.fillStyle = '#001D39';
    g.font = '52px monospace';
    g.fillText('LITRES', 330, 220);
  } else if (kind === 'incident') {
    g.beginPath();
    g.arc(400, 300, 150, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(400, 300, 70, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.beginPath();
    g.arc(400, 230, 90, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(400, 520, 170, 150, 0, Math.PI, 0);
    g.fill();
    g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.font = '28px sans-serif';
  g.fillText('SAMPLE PHOTO', 20, 44);
  return c.toDataURL('image/jpeg', 0.8);
}
