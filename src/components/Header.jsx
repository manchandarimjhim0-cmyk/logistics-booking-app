
import { ArrowUpRight, LogIn, UserPlus } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Features', href: '#capabilities' },
  { label: 'About Us', href: '#fleet-coverage' },
  { label: 'Contact', href: '#contact' },
];

export default function Header({ onAuthClick }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07182f]/95 text-white shadow-lg shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-500/20">
            <svg
              className="h-7 w-7"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="4" y="10" width="17" height="13" rx="2.5" fill="white" />
              <path
                d="M21 14H26.5C27.4 14 28.2 14.4 28.7 15.1L31.4 18.7C31.8 19.2 32 19.8 32 20.5V23H21V14Z"
                fill="#07182f"
              />
              <circle cx="10.5" cy="25" r="2.75" fill="white" />
              <circle cx="26.5" cy="25" r="2.75" fill="white" />
            </svg>
          </span>

          <span className="flex flex-col leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-white">
              <span>Truck</span>
              <span className="text-orange-500">Saathi</span>
            </span>
            <span className="mt-1 text-[9px] font-semibold tracking-[0.12em] text-slate-400">
              PAN-INDIA LOGISTICS PLATFORM
            </span>
          </span>
        </a>

        {/* Navigation */}
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={`relative py-2 text-[13px] font-semibold transition-colors hover:text-orange-400 ${
                index === 0
                  ? 'text-orange-400 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-orange-500'
                  : 'text-slate-300'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Authentication buttons */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onAuthClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-500/60 px-3 py-2 text-xs font-semibold text-white transition hover:border-orange-400 hover:bg-white/5 sm:px-4 sm:text-sm"
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </button>

          <button
            type="button"
            onClick={onAuthClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 sm:px-4 sm:text-sm"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Sign Up
            <ArrowUpRight className="hidden h-3.5 w-3.5 sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
