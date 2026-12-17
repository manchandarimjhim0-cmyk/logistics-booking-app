import { ClipboardCheck, Compass, Layers, Route } from 'lucide-react';

const CAPABILITIES = [
  {
    icon: Route,
    title: 'Direct Route Intake',
    description:
      'Capture exact pickup and drop locations in a single clean form designed for fast dispatch.',
  },
  {
    icon: Layers,
    title: 'Multiple Truck Formats',
    description:
      'Supports requirements across closed containers, open-body vehicles, and long-haul trailers.',
  },
  {
    icon: Compass,
    title: 'Pan-India Corridor Ready',
    description:
      'Built for intrastate transfers, industrial belts, port drayage, and long-distance highway lanes.',
  },
  {
    icon: ClipboardCheck,
    title: 'Timestamped Sheet Records',
    description:
      'Every booking logs pickup, drop, customer mobile number, and timestamp directly to Google Sheets.',
  },
];

export default function ValuePillars() {
  return (
    <section id="capabilities" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built for Fast, Friction-Free Freight Booking
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Designed around how shippers and transport teams actually book loads—clear route
            inputs, validated mobile numbers, and zero unnecessary steps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-orange-200 hover:bg-white hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-orange-400">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
