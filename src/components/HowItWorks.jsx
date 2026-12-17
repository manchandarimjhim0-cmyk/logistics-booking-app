const STEPS = [
  {
    number: '01',
    title: 'Enter Pickup & Drop Locations',
    description:
      'Specify your source hub and delivery destination—industrial estates, warehouses, or city centers.',
  },
  {
    number: '02',
    title: 'Share Customer Mobile Number',
    description:
      'Provide a valid 10-digit Indian mobile number so your booking can be verified and confirmed.',
  },
  {
    number: '03',
    title: 'Instant Booking Capture',
    description:
      'Your request is validated immediately and recorded with an exact timestamp for dispatch coordination.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
            Simple 3-Step Flow
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How Truck Booking Works
          </h2>
          <p className="mt-3 text-base text-slate-600">
            No account creation or lengthy paperwork—submit a load inquiry in under a minute.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-sm font-extrabold text-orange-600">
                {step.number}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
