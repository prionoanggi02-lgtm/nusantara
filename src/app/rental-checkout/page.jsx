'use client';

import { Suspense, useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import CustomerShell from '@/components/CustomerShell';
import CheckoutSteps from '@/components/CheckoutSteps';
import {
  DEFAULT_FLEET,
  HELD_SEATS_KEY,
  formatRupiah,
  generateBookingCode,
  getFleet,
  saveCustomerBooking,
} from '@/lib/storage';

function RentalCheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();
  const unitKey = (params.get('unit') || 'avanza').toLowerCase();

  const [selectedUnit, setSelectedUnit] = useState(DEFAULT_FLEET[2]);
  const [name, setName] = useState('');
  const [nik, setNik] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [sim, setSim] = useState('');
  const [pkg, setPkg] = useState('lepas-kunci');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [duration, setDuration] = useState(1);
  const [pickup, setPickup] = useState('Jakarta (Pool Cikini)');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    setStartDate(todayStr);
    const list = getFleet().filter((u) => u.category === 'Rental Mobil');
    const matched = list.find(
      (u) => String(u.id).toLowerCase() === unitKey || String(u.slug).toLowerCase() === unitKey
    );
    if (matched) setSelectedUnit(matched);
  }, [unitKey, todayStr]);

  const isDriverOnly =
    String(selectedUnit?.slug || '').toLowerCase().includes('hiace') ||
    String(selectedUnit?.name || '').toLowerCase().includes('hiace');

  useEffect(() => {
    if (isDriverOnly) {
      setPkg('dengan-driver');
      setSim('');
    }
  }, [isDriverOnly]);

  const isWithDriver = isDriverOnly || pkg === 'dengan-driver';
  const isDelivery = pickup.startsWith('Antar Ke Lokasi');
  const unitSubtotal = (Number(selectedUnit.price) || 450000) * duration;
  const driverSubtotal = isWithDriver ? 200000 * duration : 0;
  const deliverySubtotal = isDelivery ? 50000 : 0;
  const grandTotal = unitSubtotal + driverSubtotal + deliverySubtotal;

  const fmtDate = (d) =>
    d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const startDateObj = new Date((startDate || todayStr) + 'T00:00:00');
  const endDateObj = new Date(startDateObj);
  endDateObj.setDate(endDateObj.getDate() + duration);

  function handleSubmit(e) {
    e.preventDefault();
    const bookingCode = generateBookingCode('rental');
    const finalPickup = isDelivery && deliveryAddress.trim() ? `Antar Ke: ${deliveryAddress.trim()}` : pickup;

    const latestBooking = {
      type: 'rental',
      fleetId: selectedUnit.id,
      bookingCode,
      screenTicketId: `NSR${Date.now().toString(16).toUpperCase()}`,
      passengerCount: 1,
      passengers: [
        {
          no: 1,
          fullName: name.trim(),
          nik: nik.trim(),
          phone: phone.trim(),
          email: email.trim() || '-',
          seat: isWithDriver ? 'Dengan Driver' : 'Lepas Kunci',
        },
      ],
      passenger: {
        fullName: name.trim(),
        phone: phone.trim(),
        email: email.trim() || '-',
        idCard: nik.trim(),
        seatNumber: `${duration} Hari (${isWithDriver ? 'Driver' : 'Lepas Kunci'})`,
      },
      trip: {
        route: `Rental ${selectedUnit.name} (${duration} Hari)`,
        originPool: finalPickup,
        destinationPool: isWithDriver ? 'Dengan Driver Profesional' : 'Lepas Kunci (24 Jam/Hari)',
        date: `${fmtDate(startDateObj)} s/d ${fmtDate(endDateObj)}`,
        departureTime: `${startTime} WIB`,
        estimatedArrival: `${duration} Hari`,
        vehicle: `${selectedUnit.name} (${selectedUnit.spec})`,
      },
      payment: {
        baseFare: grandTotal,
        uniqueCode: 0,
        totalPaid: grandTotal,
        method: 'Virtual Account / QRIS (Otomatis)',
        status: 'TERVERIFIKASI / LUNAS',
      },
    };

    try {
      localStorage.setItem(
        HELD_SEATS_KEY,
        JSON.stringify({ key: `rental_${selectedUnit.id}`, seats: [], expiresAt: Date.now() + 10 * 60 * 1000 })
      );
    } catch (_) {}
    saveCustomerBooking(latestBooking);

    const q = new URLSearchParams({
      type: 'rental',
      unit: selectedUnit.name,
      days: String(duration),
      basePrice: String(grandTotal),
    });
    router.push(`/pembayaran?${q.toString()}`);
  }

  return (
    <>
      <CheckoutSteps currentStep={1} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <Link
            href="/rental-mobil"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-sky-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Pilihan Unit Armada</span>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Section 1: Data Diri Penyewa */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Data Diri Penyewa</h2>
                  <p className="text-xs text-slate-600">
                    {isDriverOnly
                      ? 'Unit Toyota HiAce wajib menggunakan driver resmi (tidak perlu mengisi nomor SIM A).'
                      : isWithDriver
                      ? 'Isi data pemesan sesuai e-KTP untuk koordinasi penjemputan bersama driver (tidak perlu SIM A).'
                      : 'Pastikan data sesuai e-KTP dan SIM A asli untuk verifikasi serah terima unit lepas kunci.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="rental-name"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Nama Lengkap Sesuai KTP *
                  </label>
                  <input
                    id="rental-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap penyewa"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rental-nik"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                    >
                      NIK / No. Identitas KTP *
                    </label>
                    <input
                      id="rental-nik"
                      type="text"
                      value={nik}
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))}
                      maxLength={16}
                      minLength={16}
                      pattern="\d{16}"
                      inputMode="numeric"
                      placeholder="Masukkan 16 digit NIK KTP"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                      required
                    />
                    <span className="text-xs text-slate-600 mt-1 block">Wajib 16 digit angka sesuai nomor KTP</span>
                  </div>

                  <div>
                    <label
                      htmlFor="rental-phone"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                    >
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      id="rental-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rental-email"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                    >
                      Email Penerima Bukti Sewa
                    </label>
                    <input
                      id="rental-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                    />
                  </div>

                  {!isWithDriver && (
                    <div>
                      <label
                        htmlFor="rental-sim"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                      >
                        Nomor SIM A Aktif *
                      </label>
                      <input
                        id="rental-sim"
                        type="text"
                        value={sim}
                        onChange={(e) => setSim(e.target.value.replace(/\D/g, '').slice(0, 16))}
                        maxLength={16}
                        minLength={16}
                        pattern="\d{16}"
                        inputMode="numeric"
                        title="Nomor SIM harus terdiri dari 16 digit angka"
                        placeholder="Masukkan 16 digit nomor SIM A"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                        required
                      />
                      <span className="text-xs text-slate-600 mt-1 block">
                        Wajib 16 digit angka untuk paket sewa Lepas Kunci
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 2: Paket & Jadwal */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Detail Paket &amp; Jadwal Sewa</h2>
                  <p className="text-xs text-slate-600">Pilih paket layanan, tanggal mulai sewa, dan durasi penggunaan</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-colors ${
                    isDriverOnly
                      ? 'border-slate-200 bg-slate-100 opacity-70 cursor-not-allowed'
                      : !isWithDriver
                      ? 'border-sky-700 bg-sky-50/50 cursor-pointer'
                      : 'border-slate-200 bg-white cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="pkg"
                    checked={!isWithDriver}
                    disabled={isDriverOnly}
                    onChange={() => {
                      if (!isDriverOnly) setPkg('lepas-kunci');
                    }}
                    className="mt-1 accent-sky-700"
                  />
                  <div>
                    <span className="text-sm font-extrabold text-slate-900 block">Lepas Kunci (24 Jam/Hari)</span>
                    <span className="text-xs text-slate-600 block mt-0.5">
                      {isDriverOnly
                        ? 'Tidak tersedia untuk Toyota HiAce (khusus layanan dengan driver)'
                        : 'Kendarai sendiri • Syarat e-KTP & SIM A'}
                    </span>
                    <span className={`text-xs font-bold block mt-1 ${isDriverOnly ? 'text-slate-600' : 'text-emerald-700'}`}>
                      {isDriverOnly ? 'Otomatis dialihkan ke paket Dengan Driver' : 'Tanpa biaya tambahan'}
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                    isWithDriver ? 'border-sky-700 bg-sky-50/50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="pkg"
                    checked={isWithDriver}
                    onChange={() => setPkg('dengan-driver')}
                    className="mt-1 accent-sky-700"
                  />
                  <div>
                    <span className="text-sm font-extrabold text-slate-900 block">
                      Dengan Driver Profesional{isDriverOnly ? ' (Wajib HiAce)' : ''}
                    </span>
                    <span className="text-xs text-slate-600 block mt-0.5">Lebih santai • Operasional 12 jam/hari</span>
                    <span className="text-xs font-bold text-sky-700 block mt-1">+Rp 200.000 / hari</span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="rental-date"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Tanggal Mulai Sewa *
                  </label>
                  <input
                    id="rental-date"
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="rental-time"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Jam Ambil / Jemput *
                  </label>
                  <input
                    id="rental-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="rental-duration"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Durasi Sewa *
                  </label>
                  <select
                    id="rental-duration"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((d) => (
                      <option key={d} value={d}>{d} Hari</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="rental-pickup"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Lokasi Ambil Unit *
                  </label>
                  <select
                    id="rental-pickup"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                  >
                    <option value="Jakarta (Pool Cikini)">Jakarta (Pool Cikini)</option>
                    <option value="Bekasi (Summarecon)">Bekasi (Summarecon)</option>
                    <option value="Cirebon (Pool Stasiun / Kota)">Cirebon (Pool Stasiun / Kota)</option>
                    <option value="Kuningan (Cirendang)">Kuningan (Cirendang)</option>
                    <option value="Antar Ke Lokasi (Hotel/Stasiun/Bandara/Lainnya)">
                      Antar Ke Lokasi (Hotel/Stasiun/Bandara/Lainnya) (+Rp 50.000)
                    </option>
                  </select>
                </div>

                {isDelivery && (
                  <div>
                    <label
                      htmlFor="rental-delivery"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                    >
                      Detail Alamat Pengantaran *
                    </label>
                    <input
                      id="rental-delivery"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Contoh: Hotel Aston Cirebon / Stasiun Gambir / Bandara Soetta"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                      required
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Summary */}
          <div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5 sticky top-28">
              <h3 className="font-extrabold text-slate-900 border-b border-slate-200 pb-3">Ringkasan Sewa Unit</h3>

              <div className="flex items-center gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-24 h-16 bg-white rounded-xl border border-slate-200 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={selectedUnit.image}
                    alt={selectedUnit.name}
                    width={96}
                    height={64}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="text-xs font-bold text-sky-700 uppercase tracking-wider block">
                    {selectedUnit.subCategory}
                  </span>
                  <span className="text-sm font-black text-slate-900 block">{selectedUnit.name}</span>
                  <span className="text-xs text-slate-600 block">{selectedUnit.spec}</span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-600">Paket Layanan:</span>
                  <span className="font-bold text-slate-900">{isWithDriver ? 'Dengan Driver' : 'Lepas Kunci'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Mulai Sewa:</span>
                  <span className="font-bold text-slate-900">{fmtDate(startDateObj)}, {startTime} WIB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Selesai Sewa:</span>
                  <span className="font-bold text-slate-900">{fmtDate(endDateObj)}, {startTime} WIB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Durasi:</span>
                  <span className="font-bold text-sky-700">{duration} Hari</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Tarif Unit ({duration} Hari):</span>
                  <span className="font-semibold text-slate-900">{formatRupiah(unitSubtotal)}</span>
                </div>
                {isWithDriver && (
                  <div className="flex justify-between text-slate-600">
                    <span>Jasa Driver ({duration} Hari):</span>
                    <span className="font-semibold text-slate-900">{formatRupiah(driverSubtotal)}</span>
                  </div>
                )}
                {isDelivery && (
                  <div className="flex justify-between text-slate-600">
                    <span>Biaya Antar ke Lokasi:</span>
                    <span className="font-semibold text-amber-800">+{formatRupiah(deliverySubtotal)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-900">Total Biaya Sewa:</span>
                  <span className="font-black text-xl text-[#0F3562] font-mono">{formatRupiah(grandTotal)}</span>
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

export default function RentalCheckoutPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat form sewa...</div>}>
        <RentalCheckoutContent />
      </Suspense>
    </CustomerShell>
  );
}
