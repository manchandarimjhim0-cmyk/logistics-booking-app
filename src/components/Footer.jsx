import { SITE_CONFIG } from '../config/siteConfig';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="text-base font-bold text-white">{SITE_CONFIG.companyName}</p>
          <p className="mt-1 text-xs text-slate-400">{SITE_CONFIG.tagline}</p>
        </div>

        <nav className="flex flex-wrap gap-6 text-sm" aria-label="Footer navigation">
          <a href="#booking-form" className="transition hover:text-white">
            Book a Truck
          </a>
          <a href="#capabilities" className="transition hover:text-white">
            Capabilities
          </a>
          <a href="#how-it-works" className="transition hover:text-white">
            How It Works
          </a>
          <a href="#fleet-coverage" className="transition hover:text-white">
            Fleet &amp; Routes
          </a>
        </nav>
      </div>
    </footer>
  );
}
