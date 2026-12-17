import Header from './components/Header';
import HeroBooking from './components/HeroBooking';
import ValuePillars from './components/ValuePillars';
import HowItWorks from './components/HowItWorks';
import FleetCoverage from './components/FleetCoverage';
import Footer from './components/Footer';

export default function App() {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-slate-50">
      <Header />
      <main className="flex-1">
        <HeroBooking />
        <ValuePillars />
        <HowItWorks />
        <FleetCoverage />
      </main>
      <Footer />
    </div>
  );
}
