'use client';

import Link from 'next/link';
import { Printer, ArrowRight, Info } from 'lucide-react';
import { formatRupiah } from '@/lib/storage';

export default function ETicketCard({ booking }) {
  if (!booking) return null;

  const isRental =
    booking.type === 'rental' || String(booking.bookingCode || '').toUpperCase().startsWith('NSR-');

  const passengersList =
    Array.isArray(booking.passengers) && booking.passengers.length > 0
      ? booking.passengers
      : [
        {
          no: 1,
          fullName: booking.passenger?.fullName || '-',
          nik: booking.passenger?.idCard || '-',
          seat: booking.passenger?.seatNumber || '-',
        },
      ];

  return (
    <div
      id="printable-ticket"
      className="ticket-wrapper max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative"
    >
      <div className="ticket-notch-left" />
      <div className="ticket-notch-right" />

      {/* Top Branding Bar */}
      <div className="bg-sky-50 border-b-2 border-gold-400/60 p-6 sm:p-8 text-slate-900">
        <div className="ticket-header-row flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 flex items-center justify-center shrink-0">
              <img
                src="/images/logo.png"
                alt="Logo Nusantara Travel & Rent Car"
                width={64}
                height={64}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-gold-600 font-bold block">
                {isRental ? 'Bukti Reservasi Rental Resmi' : 'Boarding Pass Resmi'}
              </span>
              <h2 className="text-2xl font-black tracking-tight text-[#102858]">
                {isRental ? 'NUSANTARA RENT CAR' : 'NUSANTARA TRAVEL'}
              </h2>
            </div>
          </div>

          <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 text-right">
            <span className="text-xs text-slate-600 block uppercase font-semibold">Status Pemesanan</span>
            <span className="text-xs font-black text-emerald-700 inline-flex items-center gap-1.5 justify-end">
              <span className="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true" />
              {booking.payment?.status || 'TERVERIFIKASI / LUNAS'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Ticket Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Route Grid */}
        <div className="ticket-route-grid grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-slate-50 rounded-2xl border border-slate-200 items-center">
          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              {isRental ? 'Mulai Sewa' : 'Keberangkatan'}
            </span>
            <span className="text-2xl font-black text-slate-900 block mt-1">{booking.trip?.departureTime}</span>
            <span className="text-xs text-slate-600 font-medium block mt-0.5">{booking.trip?.date}</span>
            <span className="text-xs text-sky-700 font-semibold block mt-1">{booking.trip?.originPool}</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold text-sky-700 bg-white px-3 py-1 rounded-full border border-sky-200 mb-2">
              {isRental ? 'Rental Armada' : 'Executive Shuttle'}
            </span>
            <div className="w-full flex items-center justify-center gap-2">
              <div className="h-0.5 flex-1 bg-sky-300" />
              <ArrowRight className="w-5 h-5 text-sky-700 shrink-0" aria-hidden="true" />
              <div className="h-0.5 flex-1 bg-sky-300" />
            </div>
            <span className="text-xs text-slate-600 mt-1">{booking.trip?.vehicle || booking.trip?.route}</span>
          </div>

          <div className="ticket-route-dest text-left md:text-right">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              {isRental ? 'Durasi & Paket' : 'Tujuan Akhir'}
            </span>
            <span className="text-2xl font-black text-slate-900 block mt-1">{booking.trip?.estimatedArrival}</span>
            <span className="text-xs text-slate-600 font-medium block mt-0.5">{booking.trip?.date}</span>
            <span className="text-xs text-sky-700 font-semibold block mt-1">{booking.trip?.destinationPool}</span>
          </div>
        </div>

        {/* Unified Metadata Row */}
        <div className="ticket-meta-grid grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200">
          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              {isRental ? 'Data Penyewa' : 'Pemesan / Kontak Utama'}
            </span>
            <span className="text-sm font-extrabold text-slate-900 block mt-1">{booking.passenger?.fullName}</span>
            <span className="text-xs text-slate-600 block">{booking.passenger?.phone || '-'}</span>
            {isRental && (
              <span className="text-xs font-mono text-slate-600 block mt-0.5">
                NIK: {booking.passenger?.idCard || passengersList[0]?.nik || '-'}
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              {isRental ? 'Paket Sewa' : `Nomor Kursi (${passengersList.length} Kursi)`}
            </span>
            <span className="text-lg font-black text-sky-700 block mt-0.5 leading-snug">
              {booking.passenger?.seatNumber}
            </span>
            <span className="text-xs text-emerald-700 font-semibold">Confirmed</span>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Kode Booking</span>
            <span className="text-sm font-mono font-black text-slate-900 block mt-1 tracking-wider">
              {booking.bookingCode}
            </span>
            <span className="text-xs text-slate-600">Verifikasi Resmi</span>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Total Pembayaran
            </span>
            <span className="text-sm font-black text-slate-900 block mt-1">
              {formatRupiah(booking.payment?.totalPaid || 135000)}
            </span>
            <span className="text-xs text-emerald-700 font-bold">
              {booking.payment?.method || 'LUNAS / VERIFIED'}
            </span>
          </div>
        </div>

        {/* Daftar Penumpang (Khusus Travel) */}
        {!isRental && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                Daftar Penumpang &amp; Kursi ({passengersList.length} Orang)
              </span>
              <span className="text-xs text-slate-600 font-medium">Sesuai Data KTP Pemesanan</span>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <tr>
                    <th className="px-3 py-2.5 w-10">No</th>
                    <th className="px-3 py-2.5">Nama Lengkap</th>
                    <th className="px-3 py-2.5">NIK / KTP</th>
                    <th className="px-3 py-2.5 text-right">Kursi</th>
                  </tr>
                </thead>
                <tbody>
                  {passengersList.map((p, idx) => (
                    <tr
                      key={`${p.fullName}-${idx}`}
                      className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} border-t border-slate-200`}
                    >
                      <td className="px-3 py-2.5 text-xs font-bold text-slate-600">{p.no || idx + 1}</td>
                      <td className="px-3 py-2.5 text-xs font-extrabold text-slate-900">
                        {p.fullName}
                        {idx === 0 && (
                          <span className="ml-1.5 text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                            Kontak Utama
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-mono text-slate-700">{p.nik || '-'}</td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 font-mono font-black text-xs border border-sky-200">
                          {p.seat || '-'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-amber-900">
            <Info className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <span>{isRental ? 'Petunjuk Serah Terima Unit Rental:' : 'Petunjuk Penting Sebelum Keberangkatan:'}</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-amber-900 pl-1">
            {isRental ? (
              <>
                <li>
                  {String(booking.passenger?.seatNumber || '').toLowerCase().includes('driver')
                    ? 'Tunjukkan bukti reservasi ini beserta e-KTP asli saat penjemputan bersama driver.'
                    : 'Tunjukkan bukti reservasi ini beserta e-KTP & SIM A asli saat pengambilan unit.'}
                </li>
                <li>Harap hadir sesuai jadwal serah terima yang telah dipilih.</li>
                <li>Hubungi CS WhatsApp kami jika membutuhkan penyesuaian lokasi pengantaran.</li>
              </>
            ) : (
              <>
                <li>
                  Harap hadir di pool keberangkatan sekurang-kurangnya <strong>15 menit</strong> sebelum jadwal.
                </li>
                <li>Tunjukkan E-Ticket ini (digital atau cetak) kepada petugas pool saat proses check-in boarding.</li>
                <li>Kapasitas bagasi cuma-cuma per penumpang adalah maksimal 10 kg.</li>
              </>
            )}
          </ul>
        </div>

        {/* Validation Code */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-dashed border-slate-300">
          <div className="text-center sm:text-left">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Digital Validation Code
            </span>
            <div className="font-mono text-xs text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 mt-1 inline-block">
              {booking.screenTicketId}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Dicetak otomatis dari Sistem Pemesanan Resmi Nusantara Travel &amp; Rent Car
            </p>
          </div>
          <div
            aria-hidden="true"
            className="flex items-center gap-1 h-12 bg-slate-900 px-4 py-2 rounded-xl text-white font-mono text-xs"
          >
            <span>||| | | |||| | ||| || ||| | |||</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="no-print p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-bold transition-colors"
        >
          <Printer className="w-4 h-4 text-slate-600" aria-hidden="true" />
          <span>{isRental ? 'Cetak Bukti Sewa' : 'Cetak Boarding Pass'}</span>
        </button>

        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white text-sm font-bold transition-colors"
        >
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
