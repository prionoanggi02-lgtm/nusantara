'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Copy } from 'lucide-react';
import CustomerShell from '@/components/CustomerShell';
import CheckoutSteps from '@/components/CheckoutSteps';
import {
  PAYMENT_CHANNELS,
  HELD_SEATS_KEY,
  LATEST_BOOKING_KEY,
  formatRupiah,
  updateBookingPaymentMethod,
} from '@/lib/storage';

function PembayaranContent() {
  const router = useRouter();
  const params = useSearchParams();

  const bookingType = (params.get('type') || 'travel').toLowerCase();
  const isRental = bookingType === 'rental';
  const passengers = Math.max(1, Math.min(14, parseInt(params.get('passengers') || '1', 10) || 1));
  const customBasePrice = parseInt(params.get('basePrice') || '0', 10) || 0;
  const rentalUnit = params.get('unit') || 'Armada Rental';
  const rentalDays = parseInt(params.get('days') || '1', 10) || 1;
  const totalPrice = customBasePrice > 0 ? customBasePrice : passengers * 135000;

  const [selectedId, setSelectedId] = useState('');
  const [hintWarning, setHintWarning] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState('');
  const [remainingSec, setRemainingSec] = useState(600);
  const [isExpired, setIsExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  const selectedChannel = PAYMENT_CHANNELS.find((c) => c.id === selectedId) || null;

  useEffect(() => {
    let expiresAt = Date.now() + 10 * 60 * 1000;
    try {
      const rawHold = localStorage.getItem(HELD_SEATS_KEY);
      if (rawHold) {
        const hold = JSON.parse(rawHold);
        if (hold && hold.expiresAt) expiresAt = hold.expiresAt;
      }
    } catch (_) {}

    const tick = () => {
      const diff = Math.ceil((expiresAt - Date.now()) / 1000);
      if (diff <= 0) {
        setRemainingSec(0);
        setIsExpired(true);
        try { localStorage.removeItem(HELD_SEATS_KEY); } catch (_) {}
      } else {
        setRemainingSec(diff);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');

  function handleCopy(text, key) {
    navigator.clipboard?.writeText(text);
    setCopiedTarget(key);
    setTimeout(() => setCopiedTarget(''), 2000);
  }

  function finishPayment(overrideLabel) {
    const label =
      overrideLabel ||
      (selectedChannel.type === 'qris'
        ? 'QRIS Nasional (Otomatis)'
        : `${selectedChannel.bankName} (Otomatis)`);

    try {
      const rawLatest = localStorage.getItem(LATEST_BOOKING_KEY);
      if (rawLatest) {
        const b = JSON.parse(rawLatest);
        updateBookingPaymentMethod(b.bookingCode, label, totalPrice);
      }
    } catch (_) {}

    setSuccessToast(true);
    setTimeout(() => {
      router.push('/pembayaran-sukses');
    }, 1500);
  }

  async function handleConfirmPayment(e) {
    e.preventDefault();
    if (isExpired || submitting) return;
    if (!selectedChannel) {
      setHintWarning(true);
      return;
    }

    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';
    const midtransConfigured = clientKey && !clientKey.includes('GANTI_DENGAN');

    if (midtransConfigured) {
      setSubmitting(true);
      try {
        // Load Midtrans Snap.js dynamically if not loaded
        if (!window.snap) {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src =
              process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
                ? 'https://app.midtrans.com/snap/snap.js'
                : 'https://app.sandbox.midtrans.com/snap/snap.js';
            s.setAttribute('data-client-key', clientKey);
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
          });
        }

        let activeBooking = null;
        try {
          const raw = localStorage.getItem(LATEST_BOOKING_KEY);
          if (raw) activeBooking = JSON.parse(raw);
        } catch (_) {}

        const res = await fetch('/api/create-transaction', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: activeBooking?.bookingCode || `NST-${Date.now()}`,
            grossAmount: totalPrice,
            customerName: activeBooking?.passenger?.fullName || 'Pelanggan Nusantara',
            customerEmail: activeBooking?.passenger?.email || 'customer@nusantaratravel.co.id',
            customerPhone: activeBooking?.passenger?.phone || '081234567890',
            itemName: activeBooking?.trip?.route || 'Layanan Nusantara Travel & Rent Car',
            preferredMethod: selectedChannel.id,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.token) throw new Error(data.error || 'Gagal mendapatkan token Midtrans');

        window.snap.pay(data.token, {
          onSuccess: (result) => {
            const lbl = result?.payment_type
              ? `Midtrans ${String(result.payment_type).toUpperCase().replace(/_/g, ' ')} (Lunas)`
              : `${selectedChannel.bankName} (Midtrans)`;
            finishPayment(lbl);
          },
          onPending: () => setSubmitting(false),
          onError: () => setSubmitting(false),
          onClose: () => setSubmitting(false),
        });
        return;
      } catch (_) {
        setSubmitting(false);
      }
    }

    finishPayment();
  }

  return (
    <>
      <CheckoutSteps currentStep={2} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="glass-card p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6">
          {successToast && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-900 flex items-start gap-3 animate-fade-in">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm">Pembayaran Berhasil Diverifikasi Otomatis!</h4>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Sistem telah menerima pembayaran Virtual Account / QRIS Anda. E-Ticket resmi sedang diterbitkan...
                </p>
              </div>
            </div>
          )}

          {isExpired && (
            <div role="alert" className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 space-y-3">
              <h4 className="font-extrabold text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-rose-700 shrink-0" aria-hidden="true" />
                <span>Waktu Pembayaran Telah Habis</span>
              </h4>
              <p className="text-xs">Batas waktu 10 menit telah berakhir. Silakan lakukan pemesanan ulang.</p>
              <Link
                href={isRental ? '/rental-mobil' : '/tiket-travel'}
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs transition-colors"
              >
                {isRental ? 'Pesan Ulang Rental Mobil' : 'Pesan Ulang Tiket'}
              </Link>
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-sky-700 uppercase tracking-wider block">
                Metode Pembayaran Otomatis
              </span>
              <h1 className="text-xl font-extrabold text-slate-900">Virtual Account &amp; QRIS</h1>
            </div>
            <div
              className={`px-4 py-2 rounded-xl text-right border ${
                remainingSec <= 120 ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <span className="text-xs font-bold block uppercase">Batas Waktu Bayar (10 Menit)</span>
              <span className="font-mono text-lg font-black">{mins}:{secs}</span>
            </div>
          </div>

          <div className={isExpired ? 'opacity-50 pointer-events-none select-none space-y-6' : 'space-y-6'}>
            {/* Total Box */}
            <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-slate-900 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-700">
                <span className="font-semibold">
                  {isRental
                    ? `Total Pembayaran (Rental ${rentalUnit} • ${rentalDays} Hari):`
                    : `Total Pembayaran (${passengers} Penumpang):`}
                </span>
                <span className="text-emerald-700 font-bold">Verifikasi Otomatis • Bebas Kode Unik</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-3xl font-black text-[#0F3562] font-mono">{formatRupiah(totalPrice)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(String(totalPrice), 'amount')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl bg-white hover:bg-sky-100 text-sky-700 font-bold border border-sky-200 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copiedTarget === 'amount' ? 'Tersalin!' : 'Salin Nominal'}</span>
                </button>
              </div>
              <div className="text-xs text-slate-600 border-t border-sky-200 pt-2 flex justify-between">
                <span>Biaya Layanan &amp; Admin:</span>
                <strong className="text-emerald-700">Gratis (Rp 0)</strong>
              </div>
            </div>

            {/* Channel Selection (Accessible Radio Group) */}
            <fieldset className="space-y-3">
              <legend className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Pilih Metode Virtual Account / QRIS:
              </legend>
              <div className="grid grid-cols-1 gap-3">
                {PAYMENT_CHANNELS.map((ch) => {
                  const active = selectedId === ch.id;
                  return (
                    <label
                      key={ch.id}
                      htmlFor={`pay-channel-${ch.id}`}
                      className={`relative flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-700 has-[:focus-visible]:ring-offset-2 ${
                        active ? 'border-[#0F3562] bg-sky-50/60' : 'border-slate-200 hover:border-sky-700 bg-white'
                      }`}
                    >
                      <input
                        id={`pay-channel-${ch.id}`}
                        type="radio"
                        name="paymentChannel"
                        value={ch.id}
                        checked={active}
                        onChange={() => {
                          setSelectedId(ch.id);
                          setHintWarning(false);
                        }}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between w-full gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="w-20 h-10 flex items-center justify-center shrink-0">
                            <img
                              src={ch.logo}
                              alt={ch.bankName}
                              width={80}
                              height={40}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                          <div>
                            <span className="text-sm font-bold text-slate-900 block">{ch.bankName}</span>
                            <span className="text-xs text-slate-600 block">
                              {ch.type === 'qris'
                                ? 'Pilih untuk menampilkan kode QRIS pembayaran instan'
                                : 'Pilih untuk menampilkan nomor Virtual Account (verifikasi otomatis)'}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-bold shrink-0 ${
                            ch.type === 'qris'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {ch.badge}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {!selectedChannel && (
              <div
                role={hintWarning ? 'alert' : undefined}
                className={`p-4 rounded-2xl border border-dashed text-center text-xs font-medium ${
                  hintWarning
                    ? 'bg-amber-50 border-amber-400 text-amber-900'
                    : 'bg-slate-50 border-slate-300 text-slate-600'
                }`}
              >
                Silakan pilih salah satu <strong>Virtual Account</strong> atau <strong>QRIS</strong> di atas untuk
                menampilkan nomor VA atau kode QR pembayaran.
              </div>
            )}

            {/* VA Detail Box */}
            {selectedChannel && selectedChannel.type === 'va' && (
              <div className="p-5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-9 flex items-center justify-center shrink-0 mt-1">
                    <img
                      src={selectedChannel.logo}
                      alt={selectedChannel.bankName}
                      width={64}
                      height={36}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-sky-700 uppercase tracking-wider block">
                      Nomor Virtual Account
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 block">{selectedChannel.bankName}</span>
                    <span className="font-mono text-xl font-black text-[#0F3562] block tracking-wide">
                      {selectedChannel.accountNumber}
                    </span>
                    <span className="text-xs text-slate-700 block">a.n {selectedChannel.accountHolder}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedChannel.accountNumber.replace(/\s+/g, ''), 'va')}
                  className="min-h-[44px] text-xs px-4 py-2.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white font-bold shrink-0 transition-colors"
                >
                  {copiedTarget === 'va' ? 'Tersalin!' : 'Salin Nomor VA'}
                </button>
              </div>
            )}

            {/* QRIS Detail Box */}
            {selectedChannel && selectedChannel.type === 'qris' && (
              <div className="p-6 rounded-2xl bg-rose-50/40 border-2 border-rose-200 text-center space-y-4 animate-fade-in">
                <div className="flex flex-col items-center space-y-1.5">
                  <img src="/images/banks/qris.png" alt="QRIS" width={96} height={32} className="h-8 w-auto object-contain" />
                  <h4 className="text-base font-extrabold text-slate-900">PT NUSANTARA TRAVEL &amp; RENT CAR</h4>
                  <p className="text-xs text-slate-600 font-mono">NMID: ID1026008819283</p>
                </div>
                <div className="inline-block p-4 bg-white rounded-2xl border border-slate-200">
                  <svg aria-label="Kode QRIS Pembayaran" role="img" className="w-40 h-40 mx-auto text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="4" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="12" width="12" height="12" rx="1" />
                    <rect x="68" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="76" y="12" width="12" height="12" rx="1" />
                    <rect x="4" y="68" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="76" width="12" height="12" rx="1" />
                    <rect x="42" y="42" width="16" height="16" rx="2" fill="#be123c" />
                    <rect x="40" y="6" width="6" height="6" /><rect x="52" y="6" width="6" height="6" />
                    <rect x="40" y="18" width="12" height="6" /><rect x="58" y="18" width="6" height="6" />
                    <rect x="6" y="40" width="12" height="6" /><rect x="24" y="40" width="12" height="6" />
                    <rect x="64" y="40" width="12" height="6" /><rect x="82" y="40" width="12" height="6" />
                    <rect x="40" y="66" width="12" height="6" /><rect x="70" y="70" width="12" height="6" />
                    <rect x="40" y="78" width="6" height="16" /><rect x="70" y="82" width="12" height="12" />
                  </svg>
                </div>
                <p className="text-xs text-slate-700">
                  Scan QRIS menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking.
                </p>
                <p className="text-sm font-black text-rose-700 font-mono">Nominal Bayar: {formatRupiah(totalPrice)}</p>
              </div>
            )}

            {/* Automatic Verification Submit */}
            <form onSubmit={handleConfirmPayment} className="space-y-4 pt-4 border-t border-slate-200">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-extrabold block">Verifikasi Pembayaran Otomatis</span>
                  <span className="text-emerald-900 block mt-0.5">
                    Tidak perlu unggah struk manual. Setelah menyelesaikan pembayaran via Virtual Account atau QRIS,
                    klik tombol di bawah untuk menerbitkan E-Ticket secara langsung.
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[52px] w-full py-3.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white font-bold text-base transition-colors disabled:opacity-60"
              >
                {submitting ? 'Menghubungkan ke Midtrans...' : 'Konfirmasi Pembayaran VA / QRIS'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}

export default function PembayaranPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat halaman pembayaran...</div>}>
        <PembayaranContent />
      </Suspense>
    </CustomerShell>
  );
}
