
import { useState } from 'react';
import {
  loginUser,
  signupUser,
  setStoredToken,
} from '../services/apiClient';
import {
  Truck,
  PackageCheck,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  Building2,
  UserRound,
  LockKeyhole,
  Mail,
  Phone,
  TruckIcon,
  CheckCircle2,
} from 'lucide-react';

const TRUCK_IMAGE =
  'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1400&q=85';

export default function AuthPortal({ onAuthSuccess, onBack }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('shipper');
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    companyName: '',
    vehicleNumber: '',
    vehicleType: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function changeMode(loginMode) {
    setIsLogin(loginMode);
    setError('');
    setShowPassword(false);

    if (!loginMode && role === 'admin') {
      setRole('shipper');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = isLogin
        ? {
            email: form.email,
            password: form.password,
            role,
          }
        : {
            ...form,
            role,
          };

      const result = isLogin
        ? await loginUser(payload)
        : await signupUser(payload);

      setStoredToken(result.token);
      onAuthSuccess(result.user);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const roles = [
    {
      id: 'shipper',
      label: 'Shipper',
      description: 'Book goods transport',
      icon: PackageCheck,
    },
    {
      id: 'trucker',
      label: 'Trucker',
      description: 'Manage deliveries',
      icon: Truck,
    },
    ...(isLogin
      ? [
          {
            id: 'admin',
            label: 'Admin',
            description: 'Platform access',
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  const inputClass =
    'w-full rounded-xl border border-slate-700/80 bg-[#111B2B] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/10';

  const labelClass =
    'mb-2 block text-xs font-semibold tracking-wide text-slate-300';

  function InputIcon({ icon: Icon }) {
    return (
      <Icon
        size={17}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#070D19] p-3 text-white sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-3xl border border-white/10 bg-[#0B1424] shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">

        {/* LEFT: TRUCKSAATHI BRANDING */}
        <section className="relative flex min-h-[480px] flex-col justify-between overflow-hidden bg-[#101D32] p-7 sm:p-10 lg:min-h-[calc(100vh-56px)] lg:p-11">

          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${TRUCK_IMAGE}")` }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#07101f]/95 via-[#0b1830]/75 to-[#07101f]/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b1830]/60 to-transparent" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-500/20">
                <Truck size={25} strokeWidth={2.4} />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">
                  Truck<span className="text-orange-400">Saathi</span>
                </h1>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-300">
                  PAN-INDIA LOGISTICS PLATFORM
                </p>
              </div>
            </div>

            <div className="mt-16 max-w-lg sm:mt-20">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-500/15 px-3 py-2 text-[10px] font-bold tracking-[0.13em] text-orange-300">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                SMARTER LOGISTICS. BETTER CONNECTIONS.
              </div>

              <h2 className="text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
                Powering the future of
                <span className="mt-1 block text-orange-400">
                  Indian Logistics.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-200">
                Connect shippers and truckers through a smarter,
                simpler and more reliable freight booking experience.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-16">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                {
                  icon: PackageCheck,
                  title: 'Easy Booking',
                  subtitle: 'Simple load requests',
                },
                {
                  icon: Truck,
                  title: 'Load Updates',
                  subtitle: 'Delivery status',
                },
                {
                  icon: ShieldCheck,
                  title: 'Secure Access',
                  subtitle: 'Protected accounts',
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/15 bg-[#0B1424]/70 p-3 backdrop-blur-md sm:p-4"
                  >
                    <Icon size={21} className="mb-3 text-orange-400" />
                    <h3 className="text-xs font-bold text-white sm:text-sm">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
                      {item.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="mt-7 text-[11px] text-slate-400">
              © {new Date().getFullYear()} TruckSaathi. All rights reserved.
            </p>
          </div>
        </section>

        {/* RIGHT: AUTHENTICATION */}
        <section className="flex min-h-[600px] items-center justify-center bg-[#0B1220] px-5 py-8 sm:px-9 lg:min-h-[calc(100vh-56px)] lg:px-12 lg:py-7">

          <div className="max-h-[calc(100vh-90px)] w-full max-w-md overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#334155_transparent]">

            <button
              type="button"
              onClick={onBack}
              className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-orange-400"
            >
              <ArrowLeft size={16} />
              Back to Home
            </button>

            <div className="mb-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-400/10 text-orange-400">
                {role === 'admin' ? (
                  <ShieldCheck size={23} />
                ) : (
                  <UserRound size={23} />
                )}
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                {isLogin
                  ? role === 'admin'
                    ? 'Admin Login'
                    : 'Welcome Back!'
                  : 'Create Account'}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                {isLogin
                  ? 'Enter your details to access your account.'
                  : 'Join TruckSaathi and simplify your logistics journey.'}
              </p>
            </div>

            {/* MODE TABS */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#111B2B] p-1">
              <button
                type="button"
                onClick={() => changeMode(true)}
                className={`rounded-lg py-2.5 text-sm font-bold transition ${
                  isLogin
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => changeMode(false)}
                className={`rounded-lg py-2.5 text-sm font-bold transition ${
                  !isLogin
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* ROLE CARDS */}
              <div>
                <label className={labelClass}>
                  {isLogin ? 'CONTINUE AS' : 'SELECT ACCOUNT TYPE'}
                </label>

                <div className={`grid gap-2 ${
                  isLogin ? 'grid-cols-3' : 'grid-cols-2'
                }`}>
                  {roles.map((item) => {
                    const Icon = item.icon;
                    const selected = role === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setRole(item.id);
                          setError('');
                        }}
                        className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition ${
                          selected
                            ? 'border-orange-400 bg-orange-400/10 text-orange-300'
                            : 'border-slate-700 bg-[#111B2B] text-slate-400 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        <Icon size={20} className="mb-1.5" />
                        <span className="text-xs font-bold">
                          {item.label}
                        </span>
                        <span className="mt-1 text-[9px] text-slate-500">
                          {item.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {role === 'admin' && (
                  <p className="mt-2 text-xs text-orange-300">
                    <ShieldCheck size={13} className="mr-1 inline" />
                    Authorized administrator access only.
                  </p>
                )}
              </div>

              {/* SIGNUP DETAILS */}
              {!isLogin && (
                <>
                  <div>
                    <label className={labelClass}>FULL NAME</label>
                    <div className="relative">
                      <InputIcon icon={UserRound} />
                      <input
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        minLength={2}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>MOBILE NUMBER</label>
                    <div className="relative">
                      <InputIcon icon={Phone} />
                      <input
                        name="mobile"
                        value={form.mobile}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        type="tel"
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      COMPANY NAME <span className="font-normal text-slate-500">(Optional)</span>
                    </label>
                    <div className="relative">
                      <InputIcon icon={Building2} />
                      <input
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder="Enter company name"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {role === 'trucker' && (
                    <>
                      <div>
                        <label className={labelClass}>
                          VEHICLE REGISTRATION NUMBER
                        </label>
                        <div className="relative">
                          <InputIcon icon={TruckIcon} />
                          <input
                            name="vehicleNumber"
                            value={form.vehicleNumber}
                            onChange={handleChange}
                            placeholder="Enter vehicle number"
                            required
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>VEHICLE TYPE</label>
                        <div className="relative">
                          <InputIcon icon={Truck} />
                          <input
                            name="vehicleType"
                            value={form.vehicleType}
                            onChange={handleChange}
                            placeholder="e.g. Mini Truck, Container"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* EMAIL */}
              <div>
                <label className={labelClass}>EMAIL ADDRESS</label>
                <div className="relative">
                  <InputIcon icon={Mail} />
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    type="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className={labelClass}>PASSWORD</label>
                <div className="relative">
                  <InputIcon icon={LockKeyhole} />
                  <input
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isLogin ? undefined : 8}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-orange-400"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                {!isLogin && (
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Use at least 8 characters for your password.
                  </p>
                )}
              </div>

              {error && (
                <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? role === 'admin'
                      ? 'Secure Admin Login'
                      : 'Sign In to TruckSaathi'
                    : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] text-slate-500">
              <CheckCircle2 size={14} className="text-emerald-500" />
              Secure access for TruckSaathi users
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
