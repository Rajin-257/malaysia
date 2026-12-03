import { Link } from 'react-router-dom';
import { Button } from '../../components/ui';

export default function HomePage() {
  return (
    <section className="relative -mt-20 flex min-h-screen w-full flex-col justify-center overflow-hidden px-5 pb-16 pt-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(45,212,191,0.28),transparent_42%),radial-gradient(circle_at_82%_12%,rgba(56,189,248,0.18),transparent_36%),linear-gradient(160deg,#07161c_0%,#0b3d3a_48%,#102a33_100%)]" />
        <div className="absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-teal/35 blur-3xl animate-soft-pulse" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-sky/25 blur-3xl animate-soft-pulse" />
      </div>

      <div className="mx-auto w-full max-w-6xl animate-rise">
        <p className="font-display text-6xl leading-none tracking-tight text-white md:text-8xl">
          MediTrack
        </p>
        <h1 className="mt-5 max-w-2xl text-2xl font-semibold leading-snug text-white md:text-3xl">
          Medical reports, managed with clarity across hospitals and agencies.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
          Register workers, upload secure PDFs, track fit status, and let agencies monitor progress
          in one multi-tenant system.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/find-report">
            <Button variant="light">Find Report</Button>
          </Link>
          <Link to="/login">
            <Button variant="outlineDark">Staff Login</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
