'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Route, ShieldCheck, Users, Ticket } from 'lucide-react';
import CustomerShell, { useCSModal } from '@/components/CustomerShell';
import { DEFAULT_FLEET, FLEET_KEY, formatRupiah, getFleet } from '@/lib/storage';

const INITIAL_RENTAL_UNITS = DEFAULT_FLEET.filter((u) => u.category === 'Rental Mobil');

function HomeContent() {
  const { openCS } = useCSModal();
  const [rentalUnits, setRentalUnits] = useState(INITIAL_RENTAL_UNITS);
  const [showAllFleet, setShowAllFleet] = useState(false);

  useEffect(() => {
    const load = () => setRentalUnits(getFleet().filter((u) => u.category === 'Rental Mobil'));
    load();
    const onStorage = (e) => {
      if (e.key === FLEET_KEY) load();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', load);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', load);
    };
  }, []);

  const displayedUnits = showAllFleet ? rentalUnits : rentalUnits.slice(0, 3);

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-slate-50 text-slate-900 pt-14 pb-20 sm:pt-20 sm:pb-24 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-gold-50 border border-gold-200 text-xs font-bold text-gold-700 uppercase tracking-widest">
                PT Nusantara Travel &amp; Rent Car • Executive Shuttle &amp; Rent Car
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-slate-900">
                Perjalanan Aman, Nyaman &amp; Tepat Waktu Bersama{' '}
                <span className="text-[#102858]">Nusantara Travel &amp; Rent Car</span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                Layanan transportasi resmi untuk rute{' '}
                <strong className="text-slate-900">
                  Jakarta (Cikini), Bekasi (Summarecon), Cirebon (Stasiun/Kota), dan Kuningan (Cirendang)
                </strong>
                . Menggunakan armada Toyota HiAce Commuter via Tol Cipali dengan pemesanan kursi langsung.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/tiket-travel"
                  className="min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm transition-colors"
                >
                  Pesan Tiket Travel
                </Link>

                <Link
                  href="/rental-mobil"
                  className="min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-gold-50 hover:bg-gold-100 text-[#102858] font-bold text-sm border border-gold-300 transition-colors"
                >
                  Katalog Rental Mobil
                </Link>

                <a
                  href="#armada"
                  className="min-h-[44px] inline-flex items-center text-sm font-bold text-sky-700 hover:text-sky-900 underline underline-offset-4 px-2"
                >
                  Lihat Armada Kami
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
                <div>
                  <span className="text-2xl font-black text-[#102858] block font-mono">4 Kota Pool</span>
                  <span className="text-slate-600 text-xs block mt-0.5">Jakarta, Bekasi, Cirebon, Kuningan</span>
                </div>
                <div>
                  <span className="text-2xl font-black text-[#102858] block font-mono">14 Kursi</span>
                  <span className="text-slate-600 text-xs block mt-0.5">HiAce Executive Reclining Seat</span>
                </div>
                <div>
                  <span className="text-2xl font-black text-[#102858] block font-mono">VA &amp; QRIS</span>
                  <span className="text-slate-600 text-xs block mt-0.5">Pembayaran &amp; E-Ticket Digital</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md text-center space-y-2.5">
                <div className="flex items-center justify-center">
                  <img
                    src="/images/logo.png"
                    alt="Nusantara Travel & Rent Car"
                    width={280}
                    height={261}
                    fetchPriority="high"
                    className="w-56 sm:w-64 h-auto object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold text-slate-900">Executive Shuttle &amp; Rent Car</h2>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto">
                    Armada terawat, driver berlisensi, beroperasi setiap hari dengan jadwal keberangkatan pagi dan sore.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Keunggulan Layanan */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 space-y-2">
          <span className="text-xs font-bold text-gold-600 uppercase tracking-widest block">
            Standar Operasional
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Fasilitas &amp; Layanan Nusantara
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Seluruh keberangkatan dikelola langsung oleh tim operasional pool dengan jadwal teratur dan pilihan kursi pasti.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <Route className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Jalur Tol Cipali &amp; Trans Jawa</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Perjalanan Jakarta, Bekasi, Cirebon, dan Kuningan ditempuh melalui ruas tol utama untuk menjaga ketepatan jadwal pool.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Armada Terawat &amp; Uji KIR Rutin</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Perawatan berkala di bengkel resmi serta pembersihan kabin sebelum setiap jadwal keberangkatan dan serah terima rental.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Driver Berlisensi &amp; Terlatih</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pengemudi resmi yang mengutamakan keselamatan penumpang dengan standar berkendara defensif di jalan tol maupun kota.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <Ticket className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">E-Ticket Digital &amp; Nomor Kursi Pasti</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pilih kursi langsung saat pemesanan, bayar lewat Virtual Account atau QRIS, dan dapatkan boarding pass resmi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Armada Resmi Nusantara (Terintegrasi dengan Menu Rental Mobil) */}
      <section id="armada" className="py-16 sm:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-bold text-gold-600 uppercase tracking-widest block">
                Galeri Unit Kendaraan
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Armada Resmi Nusantara
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Pilihan kendaraan yang tersinkronisasi langsung dengan katalog Rental Mobil dan operasional Admin.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {rentalUnits.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllFleet((v) => !v)}
                  className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs border border-slate-300 transition-colors"
                >
                  {showAllFleet ? 'Tampilkan Lebih Sedikit' : `Tampilkan Semua Armada (${rentalUnits.length} Unit)`}
                </button>
              )}
              <Link
                href="/rental-mobil"
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-xs transition-colors"
              >
                Buka Menu Rental Mobil
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedUnits.map((u) => {
              const isAvailable = u.status === 'Tersedia';
              const isHiace =
                String(u.slug || '').toLowerCase().includes('hiace') ||
                String(u.name || '').toLowerCase().includes('hiace');
              const displayPrice = isHiace ? (Number(u.price) || 0) + 200000 : Number(u.price) || 0;

              return (
                <article
                  key={u.id}
                  className={`bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between ${
                    isAvailable ? '' : 'opacity-85'
                  }`}
                >
                  <div>
                    <div className="h-52 bg-slate-50 border-b border-slate-200 relative overflow-hidden flex items-center justify-center p-4">
                      <img
                        src={u.image}
                        alt={u.name}
                        width={400}
                        height={240}
                        className="w-full h-full object-contain"
                      />
                      <span
                        className={`absolute top-3 left-3 px-3 py-1 font-bold text-xs rounded-lg border ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isAvailable ? 'Unit Tersedia' : 'Sedang Disewa'}
                      </span>
                      {isHiace && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 bg-sky-50 text-sky-700 font-bold text-xs rounded-lg border border-sky-200">
                          Wajib Driver
                        </span>
                      )}
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <span className="text-xs font-bold text-sky-700 uppercase tracking-wider block">
                          {u.subCategory || 'Armada Rental'}
                        </span>
                        <h3 className="text-xl font-black text-slate-900 mt-1">{u.name}</h3>
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 pt-3 border-t border-slate-200">
                        <li className="flex justify-between gap-2">
                          <span className="text-slate-600">Kapasitas:</span>
                          <span className="font-bold text-slate-900">{u.capacity}</span>
                        </li>
                        <li className="flex justify-between gap-2">
                          <span className="text-slate-600">Transmisi:</span>
                          <span className="font-bold text-slate-900">{u.transmission}</span>
                        </li>
                        <li className="flex justify-between gap-2">
                          <span className="text-slate-600">Fasilitas:</span>
                          <span className="font-bold text-slate-900 text-right">{u.facilities || u.spec}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="p-6 pt-0 space-y-3">
                    <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
                      <span className="text-xs text-slate-600 font-medium">
                        {isHiace ? 'Tarif / Hari (+ Driver):' : 'Tarif / Hari:'}
                      </span>
                      <span className="text-lg font-black text-[#102858] font-mono">
                        {formatRupiah(displayPrice)}
                      </span>
                    </div>
                    {isAvailable ? (
                      <Link
                        href={`/rental-checkout?unit=${encodeURIComponent(u.id)}`}
                        className="min-h-[44px] w-full py-3 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm flex items-center justify-center transition-colors"
                      >
                        Sewa {u.name}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="min-h-[44px] w-full py-3 rounded-xl bg-slate-200 text-slate-600 font-bold text-sm"
                      >
                        Sedang Disewa
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {rentalUnits.length > 3 && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setShowAllFleet((v) => !v)}
                className="min-h-[48px] inline-flex items-center justify-center px-7 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm border border-slate-300 transition-colors"
              >
                {showAllFleet
                  ? 'Tampilkan 3 Armada Utama'
                  : `Lihat Semua ${rentalUnits.length} Armada Nusantara`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Rute Operasional Pool */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 text-slate-900">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold text-gold-600 uppercase tracking-widest block">
                Jaringan Pool Resmi
              </span>
              <h2 className="text-3xl font-black text-slate-900">Rute Reguler Nusantara Travel</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Keberangkatan setiap hari dengan jadwal pagi dan sore. Lokasi pool berada dekat akses gerbang tol dan pusat kota.
              </p>
              <ul className="space-y-2 text-sm text-slate-700 pt-2">
                <li><strong className="text-slate-900">Jakarta:</strong> Pool Cikini (Pusat Kota)</li>
                <li><strong className="text-slate-900">Bekasi:</strong> Pool Summarecon Bekasi</li>
                <li><strong className="text-slate-900">Cirebon:</strong> Pool Stasiun / Pusat Kota Cirebon</li>
                <li><strong className="text-slate-900">Kuningan:</strong> Pool Cirendang Kuningan</li>
              </ul>
            </div>

            <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 text-center space-y-4">
              <h3 className="text-xl font-extrabold text-slate-900">Siap Memulai Perjalanan Anda?</h3>
              <p className="text-sm text-slate-600">
                Pesan tiket secara online langsung dari perangkat Anda tanpa antre di pool.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <Link
                  href="/tiket-travel"
                  className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm transition-colors"
                >
                  Buka Jadwal &amp; Tiket Travel
                </Link>
                <button
                  type="button"
                  onClick={openCS}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-sm border border-emerald-200 transition-colors"
                >
                  <img
                    src="/images/whatsapp.png"
                    alt=""
                    aria-hidden="true"
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain shrink-0"
                  />
                  <span>Hubungi CS WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <CustomerShell>
      <HomeContent />
    </CustomerShell>
  );
}
