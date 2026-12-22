
import { ArrowRight, CheckCircle2, Truck, MapPin } from 'lucide-react';
import heroTruckImg from '../assets/hero-truck.jpg';

const highlights = [
  'Reliable Full Truckload Services',
  'Pan-India Transportation Network',
  'Simple and Fast Truck Booking',
];

export default function HeroBooking() {
  const scrollToBooking = () => {
    document.getElementById('booking-form')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative overflow-hidden bg-[#07182f] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">

        {/* LEFT CONTENT */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-sm font-semibold text-orange-300">
            <Truck size={17} />
            YOUR TRUSTED LOGISTICS PARTNER
          </div>

          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Move Your Goods
            <span className="block text-orange-400">
              Across India.
            </span>
            With Confidence.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Book reliable trucks, connect with verified transporters,
            and manage your shipments through one simple platform.
          </p>

          <div className="mt-7 space-y-3">
            {highlights.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="shrink-0 text-orange-400" size={19} />
                <span className="text-sm text-slate-200 sm:text-base">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-4">
            <button
              onClick={scrollToBooking}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3.5 font-bold text-white transition hover:bg-orange-600"
            >
              Book a Truck
              <ArrowRight size={18} />
            </button>

            <button
              onClick={scrollToHowItWorks}
              className="rounded-lg border border-slate-400 px-6 py-3.5 font-semibold text-white transition hover:border-orange-400 hover:text-orange-400"
            >
              How It Works
            </button>
          </div>
        </div>

        {/* RIGHT TRUCK IMAGE */}
        <div className="relative">
          <div className="absolute -inset-5 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <img
              src={heroTruckImg}
              alt="Truck transporting goods on a highway"
              className="h-[300px] w-full object-cover sm:h-[420px]"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-500 p-3">
                  <MapPin size={22} />
                </div>
                <div>
                  <p className="font-bold text-white">
                    Nationwide Delivery
                  </p>
                  <p className="text-sm text-slate-300">
                    Connecting businesses across India
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
