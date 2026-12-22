'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { store, isLive } from '@/lib/data';
import { useAsync } from '@/lib/hooks';
import { useSession } from '@/lib/session';

function Form() {
  const router = useRouter();
  const q = useSearchParams();
  const { loginOwner, loginDriver, loginLive } = useSession();
  const [as, setAs] = useState<'owner' | 'driver'>(q.get('as') === 'driver' ? 'driver' : 'owner');
  const [driverId, setDriverId] = useState('d9');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const drivers = useAsync(() => (isLive ? Promise.resolve([]) : store.getDrivers()), []);

  async function live(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const s = await loginLive(email, pw);
      router.push(s.role === 'owner' ? '/admin' : '/driver');
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="pic" style={{ backgroundImage: 'url(/images/depot-dusk.jpg)' }}>
        <div>
          <div className="brand">
            <i />
            Fleet Control
          </div>
          <p style={{ color: 'var(--soft)', marginTop: 8 }}>Every kilometre and every litre, accounted for.</p>
        </div>
      </div>
      <div className="form">
        <Link href="/" className="back">
          Home
        </Link>
        <div className="eyebrow">Sign in</div>
        <span className="gold-rule" />
        <h2 style={{ marginBottom: 18 }}>{as === 'owner' ? 'Owner' : 'Driver'}</h2>

        {isLive ? (
          <form onSubmit={live}>
            <label className="field">
              <span>Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="field">
              <span>Password</span>
              <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required />
            </label>
            {err && <div className="alert-box" style={{ marginBottom: 12 }}>{err}</div>}
            <button className="btn gold block" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <>
            <div className="chips" style={{ marginBottom: 18 }}>
              <button className={'chip' + (as === 'owner' ? ' on' : '')} onClick={() => setAs('owner')}>
                Owner
              </button>
              <button className={'chip' + (as === 'driver' ? ' on' : '')} onClick={() => setAs('driver')}>
                Driver
              </button>
            </div>
            {as === 'owner' ? (
              <div className="stack">
                <p className="muted">Demo sign in. No password needed. You will see the whole fleet as the owner.</p>
                <button
                  className="btn gold block"
                  onClick={() => {
                    loginOwner();
                    router.push('/admin');
                  }}
                >
                  Enter as the owner
                </button>
              </div>
            ) : (
              <div className="stack">
                <p className="muted">Demo sign in. Pick a driver. A driver only sees his own truck.</p>
                <label className="field">
                  <span>Driver</span>
                  <select className="input" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
                    {(drivers.data ?? []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="btn gold block"
                  onClick={() => {
                    const d = (drivers.data ?? []).find((x) => x.id === driverId);
                    loginDriver(driverId, d?.name ?? 'Driver');
                    router.push('/driver');
                  }}
                >
                  Enter as driver
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense>
      <Form />
    </Suspense>
  );
}
