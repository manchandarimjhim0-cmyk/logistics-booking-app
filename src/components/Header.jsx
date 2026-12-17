import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Fleet & Routes', href: '#fleet-coverage' },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 shadow-sm">
            <svg
              className="h-6 w-6"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="4" y="10" width="17" height="13" rx="2.5" fill="#F97316" />
              <path
                d="M21 14H26.5C27.4 14 28.2 14.4 28.7 15.1L31.4 18.7C31.8 19.2 32 19.8 32 20.5V23H21V14Z"
                fill="#F8FAFC"
              />
              <circle cx="10.5" cy="25" r="2.75" fill="#F8FAFC" />
              <circle cx="26.5" cy="25" r="2.75" fill="#F8FAFC" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              {SITE_CONFIG.companyName}
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">
              {SITE_CONFIG.tagline}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Section navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#booking-form"
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <span>Book Truck</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
