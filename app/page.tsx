import Link from 'next/link';
import { ScrollTruck } from '@/components/ui';
import { config } from '@/lib/config';

export default function Landing() {
  return (
    <main>
      <section className="hero" style={{ backgroundImage: 'url(/images/road-sunset.jpg)' }}>
        <div className="pubnav">
          <div className="brand">
            <i />
            Fleet Control
          </div>
          <nav>
            <Link href="/proposal" className="hide-sm">
              What you get
            </Link>
            <Link href="/login" className="btn gold sm">
              Sign in
            </Link>
          </nav>
        </div>
        <div className="hero-body">
          <div className="eyebrow" style={{ color: 'var(--gold)' }}>
            Built for {config.clientName}
            {config.companyName ? ', ' + config.companyName : ''}
          </div>
          <span className="gold-rule" />
          <h1>Every kilometre and every litre, accounted for.</h1>
          <p>
            Your drivers photograph the odometer and the pump. Each photo carries the time and place. The system
            checks the fuel against the distance and tells you when the numbers do not add up.
          </p>
          <div className="hero-btns">
            <Link href="/login?as=owner" className="btn gold">
              Open the owner dashboard
            </Link>
            <Link href="/login?as=driver" className="btn light">
              Try the driver app
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="inner">
          <div className="eyebrow">What this is about</div>
          <span className="gold-rule" />
          <h2>Two leaks a WhatsApp group cannot see.</h2>
          <div className="steps">
            <div className="step">
              <b>1</b>
              <h3>Added miles</h3>
              <p className="muted">
                A truck leaves its route and the odometer climbs. By the time you notice, the week is gone. Here you see
                the extra kilometres the same day.
              </p>
            </div>
            <div className="step">
              <b>2</b>
              <h3>Fuel that does not match</h3>
              <p className="muted">
                Litres bought are compared with what the distance should have used, for that truck. Anything above your
                limit is flagged with both photos beside it.
              </p>
            </div>
            <div className="step">
              <b>3</b>
              <h3>Proof on every entry</h3>
              <p className="muted">
                Odometer, pump and incident photos are stamped with the time and GPS position. Nothing is typed from
                memory at the end of the week.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="photo-band" style={{ backgroundImage: 'url(/images/depot-dusk.jpg)' }}>
        <div className="inner">
          <h2 style={{ color: '#fff' }}>19 trucks. One screen.</h2>
          <p style={{ color: 'var(--soft)', maxWidth: 520, marginTop: 10 }}>
            Status, driver, fuel and incidents for every truck, on your phone or your desk.
          </p>
        </div>
      </section>

      <section className="band soft">
        <div className="inner">
          <div className="eyebrow">Try it now</div>
          <span className="gold-rule" />
          <h2>Click through the real screens.</h2>
          <p className="muted" style={{ maxWidth: 560, margin: '12px 0 22px' }}>
            Everything here works with sample data for 19 trucks. On a phone, the driver app opens the camera. Anything
            you add stays on your own device.
          </p>
          <div className="hero-btns">
            <Link href="/login?as=owner" className="btn">
              Owner dashboard
            </Link>
            <Link href="/login?as=driver" className="btn ghost">
              Driver app
            </Link>
            <Link href="/proposal" className="btn ghost">
              What you get and how it goes live
            </Link>
          </div>
        </div>
      </section>

      <div className="foot">
        Built by {config.builder}, {config.builderCompany}. {config.builderPhone}
      </div>
      <ScrollTruck />
    </main>
  );
}
