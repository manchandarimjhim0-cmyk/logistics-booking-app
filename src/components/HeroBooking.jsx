import { Check, MapPinned, Truck } from 'lucide-react';
import heroTruckImg from '../assets/hero-truck.jpg';
import BookingForm from './BookingForm';

const HERO_HIGHLIGHTS = [
  'Full Truckload (FTL) Across India',
  'Interstate Industrial & Port Corridors',
  'Fast Booking Without Account Signup',
];

export default function HeroBooking() {
  return (
    <section
      id="booking-form"
      className="relative overflow-hidden bg-slate-950 text-white"
    >
      {/* Subtle background image & dark gradient wash for contrast */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={heroTruckImg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900/95 to-slate-900/80" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Value Proposition + Clean Truck Visual */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-300">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>INDIA ROAD FREIGHT BOOKING</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Book Reliable Trucks for{' '}
              <span className="text-orange-400">Every Highway Route</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Move commercial goods across cities, industrial hubs, and warehouses with a
              streamlined single-step booking request.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
              {HERO_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Framed Highway Truck Visual */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/70 shadow-2xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <img
                  src={heroTruckImg}
                  alt="Commercial container freight truck on a modern Indian expressway"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-4 py-3 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPinned className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                    Intercity &amp; Interstate Freight Movement
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-semibold text-white backdrop-blur-sm">
                    FTL Dispatch
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Booking Form Card */}
          <div className="lg:col-span-6 xl:col-span-5">
            <BookingForm />
          </div>
        </div>
      </div>
    </section>
  );
}
