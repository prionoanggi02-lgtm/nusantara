'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Headset } from 'lucide-react';
import CustomerShell, { useCSModal } from '@/components/CustomerShell';
import ETicketCard from '@/components/ETicketCard';
import { findCustomerBooking, getAllCustomerBookings } from '@/lib/storage';

function CekPesananContent() {
  const { openCS } = useCSModal();
  const params = useSearchParams();

  const [query, setQuery] = useState('');
  const [recentCodes, setRecentCodes] = useState([]);
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const all = getAllCustomerBookings();
    setRecentCodes(all.slice(0, 6).map((b) => b.bookingCode));

    const codeParam = params.get('code');
    const showParam = params.get('show');
    if (codeParam) {
      setQuery(codeParam);
      runSearch(codeParam, false);
    } else if (showParam === 'latest' && all[0]) {
      setQuery(all[0].bookingCode);
      setResult(all[0]);
      setSearched(true);
    }
  }, [params]);

  function runSearch(qText, silent = false) {
    const clean = String(qText || '').trim();
    if (!clean) {
      setFeedback({ type: 'warning', text: 'Masukkan Kode Booking (NST-... / NSR-...) atau nomor WhatsApp terlebih dahulu.' });
      return;
    }
    const found = findCustomerBooking(clean);
    setSearched(true);
    setResult(found);
    if (found) {
      if (!silent) {
        setFeedback({
          type: 'success',
          text: `✓ Pesanan ditemukan: ${found.bookingCode} atas nama ${found.passenger?.fullName}.`,
        });
      }
    } else {
      setFeedback({
        type: 'error',
        text: `✕ Kode booking atau nomor WhatsApp "${clean}" tidak ditemukan.`,
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runSearch(query, false);
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-6 no-print space-y-2">
        <p className="text-xs font-bold text-sky-700 uppercase tracking-widest">
          Cek Status Pesanan &amp; Boarding Pass
        </p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Cek Pesanan &amp; E-Ticket Digital</h1>
        <p className="text-sm text-slate-600">
          Masukkan Kode Booking atau nomor WhatsApp untuk melihat status tiket dan boarding pass resmi.
        </p>
      </div>

      {/* Search Box */}
      <div className="max-w-xl mx-auto mb-8 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm no-print space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="cek-pesanan-query" className="sr-only">
            Kode Booking atau Nomor WhatsApp
          </label>
          <input
            id="cek-pesanan-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Masukkan Kode Booking (NST-... / NSR-...) atau No WhatsApp"
            className="flex-1 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm rounded-xl transition-colors shrink-0"
          >
            Cari Pesanan
          </button>
        </form>

        {feedback && (
          <div
            role="status"
            className={`text-xs font-semibold px-3.5 py-2.5 rounded-xl border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : feedback.type === 'error'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {recentCodes.length > 0 && (
          <div className="pt-2 border-t border-slate-200">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
              Riwayat Kode Booking Tersimpan:
            </span>
            <div className="flex flex-wrap gap-2">
              {recentCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setQuery(code);
                    runSearch(code, false);
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-sky-50 hover:text-sky-700 border border-slate-200 hover:border-sky-300 text-xs font-mono font-bold text-slate-800 transition-colors"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Informasi Panduan */}
      {!searched && (
        <section className="max-w-3xl mx-auto space-y-6 no-print">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-black text-sm flex items-center justify-center">
                1
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Format Kode Booking</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Gunakan awalan <strong className="font-mono text-slate-900">NST-...</strong> untuk pesanan{' '}
                <strong>Tiket Travel</strong> atau <strong className="font-mono text-slate-900">NSR-...</strong> untuk
                pesanan <strong>Rental Mobil</strong>.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-black text-sm flex items-center justify-center">
                2
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Cari via WhatsApp</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lupa kode booking? Anda tetap dapat mengecek pesanan menggunakan <strong>Nomor WhatsApp</strong> yang
                didaftarkan saat pemesanan.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-black text-sm flex items-center justify-center">
                3
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Unduh &amp; Cetak Tiket</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Setelah pesanan ditemukan, Anda dapat melihat status verifikasi pembayaran serta mencetak{' '}
                <strong>E-Ticket / Bukti Sewa</strong> resmi.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-900">Butuh bantuan mencari pesanan Anda?</h4>
              <p className="text-xs text-slate-600">
                Tim Customer Service Nusantara Travel &amp; Rent Car siap membantu pengecekan status pembayaran dan jadwal keberangkatan.
              </p>
            </div>
            <button
              type="button"
              onClick={openCS}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors shrink-0"
            >
              <img
                src="/images/whatsapp.png"
                alt=""
                aria-hidden="true"
                width={16}
                height={16}
                className="w-4 h-4 object-contain shrink-0"
              />
              <span>Hubungi CS WhatsApp</span>
            </button>
          </div>
        </section>
      )}

      {/* Result */}
      {searched && result && (
        <div className="space-y-5">
          <ETicketCard booking={result} />
          <div className="no-print max-w-3xl mx-auto p-4 sm:p-5 rounded-2xl bg-royal-50 border border-royal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-royal-700 text-white flex items-center justify-center shrink-0">
                <Headset className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-royal-900">Ada kendala dengan pesanan ini?</h3>
                <p className="text-xs text-slate-600">
                  Ajukan tiket reschedule, refund, atau laporan armada dengan kode booking{' '}
                  <strong className="font-mono text-royal-800">{result.bookingCode}</strong> terisi otomatis.
                </p>
              </div>
            </div>
            <Link
              href={`/bantuan?tab=buat&booking=${encodeURIComponent(result.bookingCode || '')}&name=${encodeURIComponent(
                result.passenger?.fullName || ''
              )}&phone=${encodeURIComponent(result.passenger?.phone || '')}&email=${encodeURIComponent(
                result.passenger?.email || ''
              )}`}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 text-white text-xs font-bold shrink-0 transition-colors"
            >
              <Headset className="w-4 h-4" aria-hidden="true" />
              <span>Buat Tiket Bantuan</span>
            </Link>
          </div>
        </div>
      )}

      {searched && !result && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mx-auto">
            <Search className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900">Pesanan Tidak Ditemukan</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tidak ada data pesanan yang cocok dengan <strong className="font-mono text-slate-900">{query}</strong>.
              Pastikan Kode Booking atau nomor WhatsApp sudah benar.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={openCS}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors"
            >
              <img
                src="/images/whatsapp.png"
                alt=""
                aria-hidden="true"
                width={16}
                height={16}
                className="w-4 h-4 object-contain shrink-0"
              />
              <span>Hubungi CS WhatsApp</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function CekPesananPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat halaman cek pesanan...</div>}>
        <CekPesananContent />
      </Suspense>
    </CustomerShell>
  );
}
