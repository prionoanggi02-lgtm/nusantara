'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CustomerShell from '@/components/CustomerShell';
import { FLEET_KEY, formatRupiah, getFleet } from '@/lib/storage';

export default function RentalMobilPage() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = () => {
      setUnits(getFleet().filter((u) => u.category === 'Rental Mobil'));
      setLoading(false);
    };
    load();
    const onStorage = (e) => {
      if (e.key === FLEET_KEY) load();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <CustomerShell>
      <section className="bg-slate-50 text-slate-900 border-b border-slate-200 py-14 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-2.5">
          <p className="text-xs font-bold text-sky-700 uppercase tracking-widest">
            Layanan Sewa Kendaraan Resmi
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            Katalog Rental Mobil Nusantara
          </h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Sewa armada harian, mingguan, maupun bulanan untuk kebutuhan keluarga, perjalanan dinas, hingga rombongan
            wisata dengan opsi lepas kunci atau driver.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Pilihan Unit Armada Rental</h2>
            <p className="text-xs text-slate-600 mt-1">
              Ketersediaan unit tersinkronisasi langsung dengan sistem operasional Admin.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
            Lepas Kunci atau Dengan Driver
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="h-44 rounded-xl bg-slate-100" />
                <div className="h-5 w-2/3 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-11 w-full rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : units.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">Belum Ada Unit Rental Tersedia</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Daftar armada rental saat ini kosong. Anda dapat memeriksa jadwal travel shuttle atau menghubungi CS kami.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/tiket-travel"
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white text-sm font-bold transition-colors"
              >
                Lihat Jadwal Travel
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {units.map((u) => {
              const isAvailable = u.status === 'Tersedia';
              const isHiace =
                String(u.slug || '').toLowerCase().includes('hiace') ||
                String(u.name || '').toLowerCase().includes('hiace');
              const displayPrice = isHiace ? (Number(u.price) || 0) + 200000 : Number(u.price) || 0;
              return (
                <article
                  key={u.id}
                  className={`bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between p-6 ${
                    isAvailable ? '' : 'opacity-85'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="h-48 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden relative flex items-center justify-center p-3">
                      <img
                        src={u.image}
                        alt={u.name}
                        width={360}
                        height={210}
                        className="w-full h-full object-contain"
                      />
                      <span
                        className={`absolute top-3 left-3 px-3 py-1 text-xs font-bold rounded-lg border ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isAvailable ? 'Unit Tersedia' : 'Sedang Disewa'}
                      </span>
                      {isHiace && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-50 text-sky-700 border border-sky-200">
                          Wajib Driver
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider block text-sky-700">
                        {u.subCategory || 'Armada Rental'}
                      </span>
                      <h3 className="text-xl font-black text-slate-900 mt-0.5">{u.name}</h3>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="flex justify-between">
                        <span>Kapasitas Kursi:</span>
                        <span className="font-bold text-slate-900">{u.capacity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transmisi &amp; Bahan Bakar:</span>
                        <span className="font-bold text-slate-900">{u.transmission}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Fasilitas:</span>
                        <span className="font-bold text-slate-900 text-right">{u.facilities || u.spec}</span>
                      </div>
                      {isHiace && (
                        <div className="flex justify-between gap-2">
                          <span>Paket Layanan:</span>
                          <span className="font-bold text-sky-700 text-right">Termasuk Driver Profesional</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-slate-200 flex items-center justify-between gap-3 mt-4">
                    <div>
                      <span className="text-xs text-slate-600 block font-medium">
                        {isHiace ? 'Tarif / Hari (Unit + Driver):' : 'Tarif Sewa / Hari:'}
                      </span>
                      <span className="text-xl font-black text-[#0F3562] font-mono">{formatRupiah(displayPrice)}</span>
                      {isHiace && (
                        <span className="text-xs text-slate-600 block">
                          Unit {formatRupiah(u.price)} + Driver Rp 200.000
                        </span>
                      )}
                    </div>

                    {isAvailable ? (
                      <Link
                        href={`/rental-checkout?unit=${encodeURIComponent(u.id)}`}
                        className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white text-xs font-bold transition-colors shrink-0"
                      >
                        Sewa Unit Ini
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-200 text-slate-600 text-xs font-bold shrink-0"
                      >
                        Sedang Disewa
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Syarat & Ketentuan */}
        <div className="mt-14 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="text-lg font-black text-slate-900">Syarat &amp; Ketentuan Rental Mobil Nusantara</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
            <div className="space-y-2">
              <p className="font-bold text-slate-900">1. Paket Sewa Lepas Kunci:</p>
              <ul className="list-disc list-inside space-y-1 pl-1">
                <li>Menyediakan e-KTP asli (16 digit NIK) dan SIM A aktif (16 digit nomor SIM).</li>
                <li>Deposit jaminan kendaraan dikembalikan penuh setelah masa sewa berakhir.</li>
                <li>Durasi sewa harian dihitung per 24 jam sejak serah terima unit.</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-900">2. Paket Sewa Dengan Driver:</p>
              <ul className="list-disc list-inside space-y-1 pl-1">
                <li>Durasi penggunaan 12 jam per hari atau fullday operasional.</li>
                <li>Driver berpengalaman untuk rute Jabodetabek, Jawa Barat, dan Jawa Tengah.</li>
                <li>Belum termasuk BBM, tol, parkir, dan uang makan driver (kecuali paket all-in).</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </CustomerShell>
  );
}
