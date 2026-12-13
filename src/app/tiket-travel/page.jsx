'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Search, Users, Calendar } from 'lucide-react';
import CustomerShell from '@/components/CustomerShell';
import { FLEET_KEY, formatRupiah, getFleet } from '@/lib/storage';

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getTomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function TiketTravelPage() {
  const [travelPackages, setTravelPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [originLabel, setOriginLabel] = useState('');
  const [destLabel, setDestLabel] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [showSchedules, setShowSchedules] = useState(false);

  const todayStr = useMemo(() => getTodayStr(), []);
  const tomorrowStr = useMemo(() => getTomorrowStr(), []);

  useEffect(() => {
    setDateStr(todayStr);

    const loadPackages = () => {
      const list = getFleet().filter((f) => f.category === 'Paket Travel');
      setTravelPackages(list);
      setLoading(false);
    };

    loadPackages();
    const onStorage = (e) => {
      if (e.key === FLEET_KEY) loadPackages();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', loadPackages);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', loadPackages);
    };
  }, [todayStr]);

  const allPools = useMemo(() => {
    const set = new Set();
    travelPackages.forEach((p) => {
      if (p.origin) set.add(p.origin);
      if (p.destination) set.add(p.destination);
    });
    return Array.from(set);
  }, [travelPackages]);

  const originOptions = allPools;

  useEffect(() => {
    if (originOptions.length > 0 && !originOptions.includes(originLabel)) {
      setOriginLabel(originOptions[0]);
    } else if (originOptions.length === 0) {
      setOriginLabel('');
    }
  }, [originOptions, originLabel]);

  const destinationOptions = useMemo(() => {
    return allPools.filter((pool) => pool !== originLabel);
  }, [allPools, originLabel]);

  useEffect(() => {
    if (destinationOptions.length > 0 && !destinationOptions.includes(destLabel)) {
      const matchedDest = travelPackages.find(
        (p) => p.origin === originLabel && p.destination && p.destination !== originLabel
      )?.destination;
      setDestLabel(matchedDest && destinationOptions.includes(matchedDest) ? matchedDest : destinationOptions[0]);
    } else if (destinationOptions.length === 0) {
      setDestLabel('');
    }
  }, [destinationOptions, destLabel, travelPackages, originLabel]);

  const schedules = useMemo(() => {
    const activeDate = dateStr || todayStr;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const selectedDateObj = new Date(activeDate + 'T00:00:00');
    const formattedDate = selectedDateObj.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return travelPackages
      .filter((p) => p.origin === originLabel && p.destination === destLabel)
      .sort((a, b) => String(a.departureTime || '').localeCompare(String(b.departureTime || '')))
      .map((p) => {
        const depTime = p.departureTime || '09:00';
        let isPassed = false;
        if (activeDate < todayStr) isPassed = true;
        else if (activeDate === todayStr) {
          const [h, m] = depTime.split(':').map(Number);
          if (!Number.isNaN(h) && !Number.isNaN(m) && currentMinutes >= h * 60 + m) {
            isPassed = true;
          }
        }
        const facilitiesList = String(p.facilities || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

        return {
          id: p.id,
          operator: p.name,
          departureTime: depTime,
          arrivalTime: p.arrivalTime || '12:15',
          duration: p.duration || '3j 15m',
          availableSeats: Number(p.availableSeats ?? 14),
          price: Number(p.price) || 135000,
          status: p.status || 'Tersedia',
          facilities: facilitiesList.length > 0 ? facilitiesList : ['AC Dingin', '14 Kursi HiAce', 'Full Tol Cipali'],
          formattedDate,
          isPassed,
        };
      });
  }, [travelPackages, originLabel, destLabel, dateStr, todayStr]);

  const allPassed = schedules.length > 0 && schedules.every((s) => s.isPassed);
  const tomorrowFormatted = new Date(tomorrowStr + 'T00:00:00').toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  function handleSearch(e) {
    e.preventDefault();
    setShowSchedules(true);
  }

  return (
    <CustomerShell>
      {/* Header Banner */}
      <section className="bg-slate-50 text-slate-900 border-b border-slate-200 py-12 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-2.5">
          <p className="text-xs font-bold text-sky-700 uppercase tracking-widest">
            Pemesanan Tiket Shuttle Online
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            Cari &amp; Pesan Tiket Travel Nusantara
          </h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Pilih rute keberangkatan, tanggal perjalanan, dan pesan kursi favorit Anda secara langsung dengan E-Ticket
            resmi.
          </p>
        </div>
      </section>

      {/* Search Form */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-12">
        <div className="bg-white text-slate-800 p-6 sm:p-8 rounded-3xl shadow-md border border-slate-200">
          {loading ? (
            <div className="py-6 text-center text-sm text-slate-600" aria-busy="true">
              Memuat rute dan jadwal travel...
            </div>
          ) : travelPackages.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">Belum Ada Jadwal Paket Travel Tersedia</h2>
              <p className="text-xs text-slate-600">
                Saat ini belum ada jadwal travel aktif yang diterbitkan oleh operasional Admin.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label
                  htmlFor="travel-origin"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Keberangkatan
                </label>
                <select
                  id="travel-origin"
                  value={originLabel}
                  onChange={(e) => setOriginLabel(e.target.value)}
                  className="w-full h-12 bg-slate-50 border border-slate-300 rounded-xl px-4 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                >
                  {originOptions.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="travel-dest"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Tujuan
                </label>
                <select
                  id="travel-dest"
                  value={destLabel}
                  onChange={(e) => setDestLabel(e.target.value)}
                  className="w-full h-12 bg-slate-50 border border-slate-300 rounded-xl px-4 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                >
                  {destinationOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="travel-date"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Tanggal Perjalanan
                </label>
                <input
                  id="travel-date"
                  type="date"
                  min={todayStr}
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full h-12 bg-slate-50 border border-slate-300 rounded-xl px-4 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="travel-passengers"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Jumlah Penumpang
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <select
                    id="travel-passengers"
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="w-full h-12 bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-4 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700 appearance-none"
                  >
                    {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} Penumpang{n === 14 ? ' (Full)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-12 bg-[#102858] hover:bg-[#0B1D42] text-white font-bold px-6 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Cari Jadwal</span>
                </button>
              </div>
            </form>
          )}

          <p className="text-xs text-slate-600 mt-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-700 shrink-0" aria-hidden="true" />
            <span>
              Rute, jam keberangkatan, dan harga tersinkronisasi langsung dengan menu Kelola Armada &amp; Paket Travel Admin.
            </span>
          </p>
        </div>
      </section>

      {/* Schedule List */}
      {showSchedules && travelPackages.length > 0 && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-16 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                Jadwal Keberangkatan: {originLabel} ke {destLabel}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Menampilkan {schedules.length} jadwal tersedia untuk rute terpilih • Armada Toyota HiAce Commuter
              </p>
            </div>
            <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3.5 py-1.5 rounded-full border border-sky-200 self-start">
              {schedules.length} Jadwal Ditemukan
            </span>
          </div>

          {allPassed && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-6 text-amber-900 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-amber-950">Jadwal Keberangkatan Hari Ini Telah Lewat</h3>
                <p className="text-xs text-amber-900">
                  Seluruh jadwal untuk tanggal terpilih telah lewat jam operasional. Silakan pesan untuk keberangkatan besok.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDateStr(tomorrowStr)}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-xs shrink-0 transition-colors"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Pesan untuk Besok ({tomorrowFormatted})</span>
              </button>
            </div>
          )}

          {schedules.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">Jadwal Tidak Ditemukan</h3>
              <p className="text-xs text-slate-600">
                Belum ada jadwal aktif untuk rute {originLabel} ke {destLabel}. Silakan pilih rute lainnya.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {schedules.map((s) => {
                const totalPrice = s.price * passengers;
                const isUnavailable = s.status !== 'Tersedia';
                const notEnoughSeats = !s.isPassed && !isUnavailable && passengers > s.availableSeats;
                const disabled = s.isPassed || isUnavailable || notEnoughSeats;
                const checkoutHref = `/checkout?scheduleId=${encodeURIComponent(s.id)}&date=${encodeURIComponent(dateStr || todayStr)}&time=${encodeURIComponent(s.departureTime)}&passengers=${passengers}&price=${s.price}&origin=${encodeURIComponent(originLabel)}&destination=${encodeURIComponent(destLabel)}`;

                return (
                  <div
                    key={s.id}
                    className={`p-6 rounded-2xl border transition-colors ${
                      s.isPassed || isUnavailable
                        ? 'bg-slate-50 border-slate-200 opacity-80'
                        : notEnoughSeats
                        ? 'bg-amber-50/40 border-amber-200'
                        : 'bg-white border-slate-200 hover:border-sky-700'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-4 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 bg-sky-50 text-sky-700 font-bold text-xs rounded-full border border-sky-200">
                            {s.operator}
                          </span>
                          <span className="text-xs font-medium text-slate-600">{s.formattedDate}</span>
                          {s.isPassed ? (
                            <span className="px-3 py-1 bg-rose-50 text-rose-700 font-bold text-xs rounded-full border border-rose-200">
                              Jadwal Telah Lewat
                            </span>
                          ) : isUnavailable ? (
                            <span className="px-3 py-1 bg-amber-50 text-amber-800 font-bold text-xs rounded-full border border-amber-200">
                              Sedang Tidak Tersedia
                            </span>
                          ) : notEnoughSeats ? (
                            <span className="px-3 py-1 bg-amber-50 text-amber-800 font-bold text-xs rounded-full border border-amber-200">
                              Kursi Tidak Cukup (Sisa {s.availableSeats})
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full border border-emerald-200">
                              Sisa {s.availableSeats} Kursi Tersedia
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-6">
                          <div>
                            <span className="text-2xl font-black text-slate-900 block">{s.departureTime}</span>
                            <span className="text-xs font-semibold text-slate-600 block">{originLabel}</span>
                          </div>
                          <div className="flex-1 max-w-[120px] text-center">
                            <span className="text-xs text-slate-600 block">{s.duration}</span>
                            <div className="h-0.5 w-full bg-slate-300 my-1" />
                            <span className="text-xs text-sky-700 font-semibold block">Via Tol Cipali</span>
                          </div>
                          <div>
                            <span className="text-2xl font-black text-slate-900 block">{s.arrivalTime}</span>
                            <span className="text-xs font-semibold text-slate-600 block">{destLabel}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                          {s.facilities.map((f) => (
                            <span
                              key={f}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="lg:border-l lg:border-slate-200 lg:pl-8 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4">
                        <div className="text-left lg:text-right">
                          <span className="text-xs text-slate-600 block font-medium">Harga per kursi</span>
                          {passengers > 1 ? (
                            <>
                              <span className="text-sm font-bold text-slate-700 block">{formatRupiah(s.price)}</span>
                              <span className="text-xs text-slate-600 block">× {passengers} penumpang</span>
                              <span className="text-2xl font-black text-[#102858] block">{formatRupiah(totalPrice)}</span>
                            </>
                          ) : (
                            <span className="text-2xl font-black text-[#102858] block">{formatRupiah(s.price)}</span>
                          )}
                        </div>

                        {disabled ? (
                          <button
                            type="button"
                            disabled
                            className="min-h-[44px] px-6 py-3 rounded-xl bg-slate-200 text-slate-600 font-bold text-sm"
                          >
                            {s.isPassed
                              ? 'Jadwal Sudah Berangkat'
                              : isUnavailable
                              ? 'Tidak Tersedia'
                              : 'Kursi Tidak Cukup'}
                          </button>
                        ) : (
                          <Link
                            href={checkoutHref}
                            className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm transition-colors"
                          >
                            Pilih Kursi &amp; Pesan
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}
    </CustomerShell>
  );
}
