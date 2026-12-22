
import { useEffect, useState } from 'react';

import Header from './components/Header';
import HeroBooking from './components/HeroBooking';
import BookingForm from './components/BookingForm';
import ValuePillars from './components/ValuePillars';
import HowItWorks from './components/HowItWorks';
import FleetCoverage from './components/FleetCoverage';
import Footer from './components/Footer';

import AuthPortal from './components/AuthPortal';
import DashboardShell from './components/DashboardShell';

import {
  fetchCurrentUser,
  getStoredToken,
  setStoredToken,
} from './services/apiClient';

export default function App() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = getStoredToken();

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const result = await fetchCurrentUser();
        setUser(result.user);
      } catch {
        setStoredToken('');
      } finally {
        setCheckingSession(false);
      }
    }

    restoreSession();
  }, []);

  function handleLogout() {
    setUser(null);
    setShowAuth(false);
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-slate-300">Loading your account...</p>
      </div>
    );
  }

  if (user) {
    return (
      <DashboardShell
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  if (showAuth) {
    return (
      <AuthPortal
        onAuthSuccess={setUser}
        onBack={() => setShowAuth(false)}
      />
    );
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#07182f]">
      <Header onAuthClick={() => setShowAuth(true)} />

      <main className="flex-1">
        <HeroBooking />

        {/* Booking form section */}
        <section
          id="booking-form"
          className="bg-[#0b1d35] px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl">
            <div className="mb-8 text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
                Get Started
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-white">
                Book Your Truck
              </h2>
              <p className="mt-3 text-sm text-slate-400">
                Enter your pickup and delivery details to submit a booking.
              </p>
            </div>

            <BookingForm />
          </div>
        </section>

        <ValuePillars />
        <HowItWorks />
        <FleetCoverage />
      </main>

      <Footer />
    </div>
  );
}
