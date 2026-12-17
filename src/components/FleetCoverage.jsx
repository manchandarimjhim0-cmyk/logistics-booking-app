import { ArrowUpRight, Container, PackageCheck, Truck } from 'lucide-react';

const VEHICLE_OPTIONS = [
  {
    name: 'Light Commercial Vehicles (LCV)',
    spec: '14 ft / 17 ft',
    idealFor: 'Regional distribution, FMCG, and intra-city warehouse transfers',
    icon: Truck,
  },
  {
    name: 'Closed Container Trucks',
    spec: '19 ft / 22 ft / 32 ft',
    idealFor: 'Weather-protected electronics, retail, pharma, and packaged cargo',
    icon: Container,
  },
  {
    name: 'Open-Body & Flatbed Trailers',
    spec: 'Multi-Axle / High-Payload',
    idealFor: 'Industrial machinery, steel, construction materials, and bulk pallets',
    icon: PackageCheck,
  },
];

const SAMPLE_CORRIDORS = [
  'Delhi NCR ↔ Mumbai',
  'Pune ↔ Bengaluru',
  'Ahmedabad ↔ Chennai',
  'Hyderabad ↔ Kolkata',
  'Jaipur ↔ Surat',
  'Nagpur ↔ Indore',
];

export default function FleetCoverage() {
  return (
    <section id="fleet-coverage" className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
              Fleet &amp; Corridors
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Commercial Fleet Categories
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Suitable for standard Indian full-truckload categories from regional LCVs to
              interstate 32 ft containers.
            </p>

            <div className="mt-7 space-y-4">
              {VEHICLE_OPTIONS.map(({ name, spec, idealFor, icon: Icon }) => (
                <div
                  key={name}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm ring-1 ring-slate-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{name}</h3>
                      <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {spec}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{idealFor}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
            <h3 className="text-lg font-bold">Major Freight Corridors</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Enter any pickup and drop city in the booking form—popular industrial lanes include:
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {SAMPLE_CORRIDORS.map((lane) => (
                <span
                  key={lane}
                  className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-slate-100"
                >
                  {lane}
                </span>
              ))}
            </div>

            <div className="mt-7 border-t border-white/10 pt-6">
              <p className="text-sm font-medium text-slate-200">
                Ready to schedule a pickup?
              </p>
              <a
                href="#booking-form"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
              >
                <span>Go to Booking Form</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
