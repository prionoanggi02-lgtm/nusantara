'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, User, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { ADMIN_SESSION_KEY } from '@/lib/storage';

const VALID_USERS = [
  { username: 'admin', email: 'admin@nusantaratravel.co.id', password: 'admin123', name: 'Admin Operasional', role: 'Super Admin' },
  { username: 'nusantara', email: 'cs@nusantaratravel.co.id', password: 'nusantara2026', name: 'Dispatcher Nusantara', role: 'Admin Operasional' },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY) || sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (raw && JSON.parse(raw)?.loggedIn) {
        router.replace('/admin');
      }
    } catch (_) {}
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const matched = VALID_USERS.find((acc) => (acc.username === u || acc.email === u) && acc.password === password);
    if (!matched) {
      setError('Username atau password tidak sesuai. Silakan periksa kembali kredensial Anda.');
      return;
    }

    const sessionData = {
      loggedIn: true,
      username: matched.username,
      name: matched.name,
      role: matched.role,
      loginAt: new Date().toISOString(),
    };

    try {
      if (remember) {
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData));
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
      } else {
        sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData));
        localStorage.removeItem(ADMIN_SESSION_KEY);
      }
    } catch (_) {}

    router.push('/admin');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center p-4 sm:p-6">
      <main className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-block">
            <img
              src="/images/logo.png"
              alt="Logo Nusantara Travel & Rent Car"
              width={160}
              height={160}
              className="w-36 h-auto mx-auto object-contain"
            />
          </Link>
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Portal Admin Operasional</span>
            </p>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1.5">Masuk ke Admin Dashboard</h1>
            <p className="text-xs text-slate-600 mt-1">
              Masuk menggunakan akun admin resmi untuk mengelola pesanan dan armada Nusantara Travel &amp; Rent Car.
            </p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-5">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Username atau Email Admin
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  placeholder="Masukkan username atau email admin"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700 focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="admin-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Masukkan password admin"
                  className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700 focus:bg-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label htmlFor="admin-remember" className="min-h-[40px] inline-flex items-center gap-2 cursor-pointer text-slate-700 font-semibold">
                <input
                  id="admin-remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-sky-700 focus:ring-sky-700"
                />
                <span>Ingat sesi login</span>
              </label>
              <span className="text-xs text-slate-600 font-medium">Akses Terbatas</span>
            </div>

            <button
              type="submit"
              className="min-h-[48px] w-full py-3.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Masuk ke Admin Dashboard</span>
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Halaman Customer</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
