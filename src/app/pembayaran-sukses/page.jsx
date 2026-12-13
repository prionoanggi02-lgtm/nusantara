'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, Ticket } from 'lucide-react';
import CustomerShell from '@/components/CustomerShell';
import CheckoutSteps from '@/components/CheckoutSteps';
import { LATEST_BOOKING_KEY, MOCK_BOOKING_SAMPLE } from '@/lib/storage';

export default function PembayaranSuksesPage() {
  const [booking, setBooking] = useState(MOCK_BOOKING_SAMPLE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LATEST_BOOKING_KEY);
      if (raw) setBooking(JSON.parse(raw));
    } catch (_) {}
  }, []);

  const extraCount =
    booking.passengers && booking.passengers.length > 1
      ? ` (+${booking.passengers.length - 1} penumpang lainnya)`
      : '';

  return (
    <CustomerShell>
      <CheckoutSteps currentStep={4} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-md text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-700 text-white rounded-2xl mx-auto flex items-center justify-center">
            <Check className="w-9 h-9 stroke-[3]" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
              Pembayaran Lunas &amp; Terverifikasi
            </span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Selamat, E-Ticket Anda Siap!</h1>
            <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
              Pembayaran Virtual Account / QRIS Anda telah sukses diverifikasi oleh sistem Nusantara Travel &amp; Rent Car. Tiket dan
              Boarding Pass resmi telah diterbitkan.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-3 max-w-lg mx-auto text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs text-slate-600 font-bold uppercase">Pemesan</span>
                <span className="text-sm font-extrabold text-slate-900 block">
                  {booking.passenger?.fullName}
                  {extraCount}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-600 font-bold uppercase">Kode Booking</span>
                <span className="text-sm font-mono font-black text-sky-700 block">{booking.bookingCode}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-slate-600">Rute / Layanan:</span>
                <span className="font-bold text-slate-900 block">{booking.trip?.route}</span>
              </div>
              <div>
                <span className="text-slate-600">Jadwal:</span>
                <span className="font-bold text-slate-900 block">
                  {booking.trip?.date}, {booking.trip?.departureTime}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-3">
            <Link
              href="/cek-pesanan?show=latest"
              className="min-h-[48px] w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <Ticket className="w-5 h-5" aria-hidden="true" />
              <span>Lihat &amp; Cetak E-Ticket Resmi</span>
            </Link>

            <Link
              href="/"
              className="min-h-[48px] w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm transition-colors inline-flex items-center justify-center"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </CustomerShell>
  );
}
