import Link from 'next/link';
import { config } from '@/lib/config';

const PHASES: [string, string[]][] = [
  ['Owner dashboard', ['All trucks with status, assigned driver, size and route', 'Truck pages with fuel, puncture and incident logs', 'Driver profiles with name, ID number, KRA PIN and photo', 'Phone and desktop layouts']],
  ['Driver app', ['Odometer photo at the start of every shift and at every fuel stop', 'Pump photo and litres at every fuel stop', 'Incident reports (puncture, breakdown, police stop) with photo', 'Time and GPS stamped on every entry']],
  ['Fuel check and added miles', ['Litres bought against what the distance should use, per truck', 'Flag limit and off-route limit set by you', 'Review queue with both photos beside each flag', 'Monthly report with CSV download and print']],
  ['WhatsApp alerts', ['Message to you when a fill-up or route is flagged', 'Optional daily summary', 'Needs a WhatsApp Business account from Meta (their charges apply)']],
];

export default function Proposal() {
  return (
    <main>
      <div className="pubnav" style={{ background: 'var(--deep)', color: '#fff' }}>
        <Link href="/" className="brand">
          <i />
          Fleet Control
        </Link>
        <nav>
          <Link href="/login" className="btn gold sm">
            Try it
          </Link>
        </nav>
      </div>
      <section className="band">
        <div className="inner" style={{ maxWidth: 820 }}>
          <div className="eyebrow">For {config.clientName}</div>
          <span className="gold-rule" />
          <h1 style={{ fontSize: 'clamp(38px,6vw,60px)' }}>What you get</h1>
          <p className="muted" style={{ marginTop: 14, fontSize: 17 }}>
            The screens you have just clicked through are the system. This page says what is included, what it costs, and what
            happens next.
          </p>

          <div className="grid g2" style={{ marginTop: 28 }}>
            {PHASES.map(([t, items]) => (
              <div className="card" key={t}>
                <h3>{t}</h3>
                <ul style={{ paddingLeft: 18 }} className="muted">
                  {items.map((i) => (
                    <li key={i} style={{ margin: '6px 0' }}>
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h2 style={{ marginTop: 48 }}>Price</h2>
          <span className="gold-rule" />
          <div className="card" style={{ marginTop: 10 }}>
            {config.quoteKsh ? (
              <div className="kpi" style={{ border: 0, padding: 0 }}>
                <div className="v">KSh {config.quoteKsh}</div>
                <div className="l">Fixed price, one time, for development of everything on this page.</div>
              </div>
            ) : (
              <p className="muted">The price is shared with you directly.</p>
            )}
            <p className="muted" style={{ marginTop: 12 }}>
              If you do not want it, you do not need to do anything.
            </p>
          </div>

          <h2 style={{ marginTop: 48 }}>Running costs, paid by you</h2>
          <span className="gold-rule" />
          <p className="muted">
            The price covers building the system. These services are billed by their own providers, to accounts in your name:
          </p>
          <div className="card flat" style={{ marginTop: 12 }}>
            <div className="kv"><span>Hosting (Vercel)</span><span>Free tier to start</span></div>
            <div className="kv"><span>Database and photo storage (Supabase)</span><span>Free tier to start, then paid by usage</span></div>
            <div className="kv"><span>WhatsApp messages (Meta)</span><span>Per conversation, if you want alerts</span></div>
            <div className="kv"><span>Live map (when added)</span><span>Provider usage fees</span></div>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>
            Exact amounts depend on how much you use them. They are quoted by the providers, not by us.
          </p>

          <h2 style={{ marginTop: 48 }}>How it goes live</h2>
          <span className="gold-rule" />
          <ol style={{ paddingLeft: 20, marginTop: 10 }} className="muted">
            <li style={{ margin: '8px 0' }}>You say yes and we agree the payment.</li>
            <li style={{ margin: '8px 0' }}>You create a Supabase account and a Vercel account in your name (about 15 minutes, we guide you).</li>
            <li style={{ margin: '8px 0' }}>We connect them, load your 19 trucks and drivers, and add the owner and driver logins.</li>
            <li style={{ margin: '8px 0' }}>We test with two or three trucks, then roll out to all of them.</li>
          </ol>

          <div className="hero-btns" style={{ marginTop: 32 }}>
            <Link href="/login?as=owner" className="btn gold">Back to the dashboard</Link>
            <a className="btn ghost" href={'https://wa.me/' + config.builderPhone.replace(/\D/g, '')}>
              Message {config.builder.split(' ')[0]} on WhatsApp
            </a>
          </div>
        </div>
      </section>
      <div className="foot">
        {config.builder}, {config.builderCompany}. {config.builderPhone}
      </div>
    </main>
  );
}
