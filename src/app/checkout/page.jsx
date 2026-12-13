'use client';

import { Suspense, useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CustomerShell from '@/components/CustomerShell';
import CheckoutSteps from '@/components/CheckoutSteps';
import {
  POOL_ADDRESSES,
  HELD_SEATS_KEY,
  formatRupiah,
  generateBookingCode,
  getTravelPrice,
  saveCustomerBooking,
} from '@/lib/storage';

const SEAT_ROWS = [
  [1, null, null, 'DRIVER'],
  [2, 3, null, 4],
  [5, 6, null, 7],
  [8, 9, null, 10],
  [11, 12, 13, 14],
];

function CheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();

  const timeParam = params.get('time') || '09:00';
  const dateParam = params.get('date') || new Date().toISOString().slice(0, 10);
  const originParam = params.get('origin') || 'Jakarta (Pool Cikini)';
  const destParam = params.get('destination') || 'Cirebon (Pool Stasiun / Kota)';
  const passengersCount = Math.max(1, Math.min(14, parseInt(params.get('passengers') || '1', 10) || 1));
  const priceParam = parseInt(params.get('price') || '0', 10);

  const [pricePerSeat, setPricePerSeat] = useState(priceParam > 0 ? priceParam : 135000);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatError, setSeatError] = useState('');
  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: passengersCount }, (_, i) => ({
      fullName: i === 0 ? '' : '',
      phone: '',
      email: '',
      nik: '',
    }))
  );

  useEffect(() => {
    if (priceParam <= 0) {
      setPricePerSeat(getTravelPrice(originParam, destParam));
    }
  }, [priceParam, originParam, destParam]);

  useEffect(() => {
    setPassengers((prev) =>
      Array.from({ length: passengersCount }, (_, i) => prev[i] || { fullName: '', phone: '', email: '', nik: '' })
    );
  }, [passengersCount]);

  const scheduleKey = `${originParam}_${destParam}_${dateParam}_${timeParam}`;

  useEffect(() => {
    const baseOccupied = timeParam === '09:00' && passengersCount <= 9 ? [1, 2, 5, 8, 11] : [];
    const list = [...baseOccupied];
    try {
      const rawHold = localStorage.getItem(HELD_SEATS_KEY);
      if (rawHold) {
        const hold = JSON.parse(rawHold);
        if (!hold.expiresAt || Date.now() >= hold.expiresAt) {
          localStorage.removeItem(HELD_SEATS_KEY);
        } else if (hold.key === scheduleKey && Array.isArray(hold.seats)) {
          hold.seats.forEach((s) => {
            if (!list.includes(s)) list.push(s);
          });
        }
      }
    } catch (_) {}
    setOccupiedSeats(list);
  }, [scheduleKey, timeParam, passengersCount]);

  const formattedDate = useMemo(() => {
    const d = new Date(dateParam + 'T00:00:00');
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  }, [dateParam]);

  const totalPrice = pricePerSeat * passengersCount;

  function toggleSeat(num) {
    if (occupiedSeats.includes(num)) return;
    setSeatError('');
    setSelectedSeats((prev) => {
      if (prev.includes(num)) return prev.filter((x) => x !== num);
      if (prev.length < passengersCount) return [...prev, num].sort((a, b) => a - b);
      if (passengersCount === 1) return [num];
      setSeatError(`Maksimal ${passengersCount} kursi sesuai jumlah penumpang. Klik kursi terpilih untuk mengganti.`);
      return prev;
    });
  }

  function updatePassenger(idx, field, val) {
    setPassengers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const cleanVal = field === 'nik' ? val.replace(/\D/g, '').slice(0, 16) : val;
        return { ...p, [field]: cleanVal };
      })
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (selectedSeats.length < passengersCount) {
      setSeatError(`Silakan pilih ${passengersCount} kursi pada denah Toyota HiAce terlebih dahulu.`);
      return;
    }

    const sortedSeats = [...selectedSeats].sort((a, b) => a - b);
    const passengersList = passengers.map((p, idx) => ({
      no: idx + 1,
      fullName: p.fullName.trim() || `Penumpang ${idx + 1}`,
      nik: p.nik.trim() || '-',
      phone: idx === 0 ? p.phone.trim() : '',
      email: idx === 0 ? p.email.trim() : '',
      seat: `No. ${sortedSeats[idx]}`,
    }));

    const bookingCode = generateBookingCode('travel');
    const latestBooking = {
      type: 'travel',
      bookingCode,
      screenTicketId: `NST${Date.now().toString(16).toUpperCase()}`,
      passengerCount: passengersCount,
      passengers: passengersList,
      passenger: {
        fullName: passengersList[0].fullName,
        phone: passengersList[0].phone || '-',
        email: passengersList[0].email || '-',
        idCard: passengersList[0].nik,
        seatNumber: sortedSeats.map((s) => `No. ${s}`).join(', '),
      },
      trip: {
        route: `${originParam} - ${destParam}`,
        originPool: POOL_ADDRESSES[originParam] || originParam,
        destinationPool: POOL_ADDRESSES[destParam] || destParam,
        date: formattedDate,
        departureTime: `${timeParam} WIB`,
        estimatedArrival: timeParam === '15:00' ? '18:15 WIB' : '12:15 WIB',
        vehicle: 'Toyota HiAce Commuter (14 Kursi)',
      },
      payment: {
        baseFare: totalPrice,
        uniqueCode: 0,
        totalPaid: totalPrice,
        method: 'Virtual Account / QRIS (Otomatis)',
        status: 'TERVERIFIKASI / LUNAS',
      },
    };

    try {
      localStorage.setItem(
        HELD_SEATS_KEY,
        JSON.stringify({ key: scheduleKey, seats: sortedSeats, expiresAt: Date.now() + 10 * 60 * 1000 })
      );
    } catch (_) {}
    saveCustomerBooking(latestBooking);

    const q = new URLSearchParams({
      type: 'travel',
      passengers: String(passengersCount),
      basePrice: String(totalPrice),
      seats: sortedSeats.join(','),
    });
    router.push(`/pembayaran?${q.toString()}`);
  }

  return (
    <>
      <CheckoutSteps currentStep={1} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Passenger Data + Seat Map */}
          <div className="lg:col-span-2 space-y-6">
            {/* Data Penumpang */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Data Diri Penumpang</h2>
                  <p className="text-xs text-slate-500">Pastikan nama dan 16 digit NIK sesuai KTP resmi</p>
                </div>
              </div>

              <div className="space-y-5">
                {passengers.map((p, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                      <h3 className="text-sm font-extrabold text-slate-900">Penumpang {idx + 1}</h3>
                      {idx === 0 && (
                        <span className="text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                          Kontak Utama
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor={`pax-name-${idx}`}
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                        >
                          Nama Lengkap Sesuai KTP *
                        </label>
                        <input
                          id={`pax-name-${idx}`}
                          type="text"
                          value={p.fullName}
                          onChange={(e) => updatePassenger(idx, 'fullName', e.target.value)}
                          placeholder={`Masukkan nama penumpang ${idx + 1}`}
                          className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`pax-nik-${idx}`}
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                        >
                          NIK / No. Identitas KTP *
                        </label>
                        <input
                          id={`pax-nik-${idx}`}
                          type="text"
                          value={p.nik}
                          onChange={(e) => updatePassenger(idx, 'nik', e.target.value)}
                          maxLength={16}
                          minLength={16}
                          pattern="\d{16}"
                          inputMode="numeric"
                          placeholder="Masukkan 16 digit NIK KTP"
                          className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                          required
                        />
                        <span className="text-xs text-slate-600 mt-1 block">Wajib 16 digit angka</span>
                      </div>
                    </div>

                    {idx === 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="pax-phone-0"
                            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                          >
                            Nomor WhatsApp Aktif *
                          </label>
                          <input
                            id="pax-phone-0"
                            type="tel"
                            value={p.phone}
                            onChange={(e) => updatePassenger(idx, 'phone', e.target.value)}
                            placeholder="Contoh: 081234567890"
                            className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pax-email-0"
                            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                          >
                            Email Penerima Tiket
                          </label>
                          <input
                            id="pax-email-0"
                            type="email"
                            value={p.email}
                            onChange={(e) => updatePassenger(idx, 'email', e.target.value)}
                            placeholder="nama@email.com"
                            className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Denah Pilih Kursi Toyota HiAce Commuter (14 Kursi) */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm">
                    2
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Pilih Nomor Kursi (HiAce Commuter 14 Kursi)</h2>
                    <p className="text-xs text-slate-600">Pilih {passengersCount} kursi tersedia pada denah kabin</p>
                  </div>
                </div>
                <span className="text-xs font-black text-sky-700 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200">
                  {selectedSeats.length} / {passengersCount} Kursi
                </span>
              </div>

              <div className="max-w-xs mx-auto bg-slate-50 p-5 rounded-3xl border-2 border-slate-200 space-y-3">
                {SEAT_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-4 gap-2.5">
                    {row.map((cell, cIdx) => {
                      if (cell === null) return <div key={cIdx} />;
                      if (cell === 'DRIVER') {
                        return (
                          <div
                            key={cIdx}
                            className="h-12 rounded-xl bg-slate-800 text-white text-xs font-bold flex items-center justify-center"
                          >
                            SUPIR
                          </div>
                        );
                      }
                      const isOccupied = occupiedSeats.includes(cell);
                      const isSelected = selectedSeats.includes(cell);
                      return (
                        <button
                          key={cell}
                          type="button"
                          disabled={isOccupied}
                          aria-pressed={isSelected}
                          aria-label={isOccupied ? `Kursi ${cell} sudah terisi` : `Kursi ${cell}${isSelected ? ' terpilih' : ''}`}
                          onClick={() => toggleSeat(cell)}
                          className={`h-12 rounded-xl font-black text-sm transition-colors flex flex-col items-center justify-center ${
                            isOccupied
                              ? 'bg-slate-200 text-slate-600 border border-slate-300'
                              : isSelected
                              ? 'bg-[#0F3562] text-white border-2 border-[#0F3562]'
                              : 'bg-white hover:bg-sky-50 text-slate-900 border-2 border-sky-700'
                          }`}
                        >
                          <span>{isSelected ? `${cell} ✓` : cell}</span>
                          {isOccupied && <span className="text-[10px] font-bold leading-none">Terisi</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {seatError && (
                <p role="alert" className="text-xs text-rose-700 font-bold text-center">
                  {seatError}
                </p>
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6 sticky top-28">
              <h3 className="font-extrabold text-slate-900 border-b border-slate-200 pb-3">Ringkasan Perjalanan</h3>

              <div className="space-y-3 text-xs text-slate-700">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-600 shrink-0">Rute:</span>
                  <span className="font-bold text-slate-900 text-right">{originParam} - {destParam}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jadwal:</span>
                  <span className="font-bold text-slate-900">{formattedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jam Berangkat:</span>
                  <span className="font-bold text-slate-900">{timeParam} WIB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jumlah Penumpang:</span>
                  <span className="font-bold text-slate-900">{passengersCount} Penumpang</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Nomor Kursi:</span>
                  <span className="font-bold text-sky-700 font-mono">
                    {selectedSeats.length > 0 ? selectedSeats.map((s) => `No. ${s}`).join(', ') : '-'}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Tarif per Kursi:</span>
                  <span>{formatRupiah(pricePerSeat)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Asuransi Jasa Raharja:</span>
                  <span className="text-emerald-700 font-semibold">Termasuk</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-900">Total Biaya:</span>
                  <span className="font-black text-xl text-[#0F3562] font-mono">{formatRupiah(totalPrice)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[48px] w-full py-3.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white font-bold text-sm text-center block transition-colors"
              >
                Lanjut ke Pembayaran VA / QRIS
              </button>
            </div>
          </div>
        </form>
      </main>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat halaman checkout...</div>}>
        <CheckoutContent />
      </Suspense>
    </CustomerShell>
  );
}
