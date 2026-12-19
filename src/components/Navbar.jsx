'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar({ onOpenCS }) {
  const pathname = usePathname();

  const isHome = pathname === '/';
  const isTiket = pathname.startsWith('/tiket-travel') || pathname.startsWith('/checkout');
  const isRental = pathname.startsWith('/rental-mobil') || pathname.startsWith('/rental-checkout');
  const isPesanan = pathname.startsWith('/cek-pesanan');
  const isBantuan = pathname.startsWith('/bantuan');

  const navClass = (active) =>
    `min-h-[44px] inline-flex items-center justify-center px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap ${
      active
        ? 'text-[#102858] font-extrabold bg-gold-50 border border-gold-200'
        : 'text-slate-700 hover:text-[#102858] hover:bg-slate-100'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 min-h-[44px]">
            <div className="h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center shrink-0">
              <img
                src="/images/logo.png"
                alt="Logo Nusantara Travel & Rent Car"
                width={56}
                height={56}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-extrabold text-[#102858] tracking-tight block leading-tight">
                NUSANTARA
              </span>
              <span className="text-xs font-bold text-gold-600 tracking-wider uppercase block">
                Travel &amp; Rent Car
              </span>
            </div>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1 font-bold text-xs tracking-wider">
            <Link href="/" className={navClass(isHome)}>BERANDA</Link>
            <Link href="/tiket-travel" className={navClass(isTiket)}>TIKET TRAVEL</Link>
            <Link href="/rental-mobil" className={navClass(isRental)}>RENTAL MOBIL</Link>
            <Link href="/cek-pesanan" className={navClass(isPesanan)}>CEK PESANAN</Link>
            <Link href="/bantuan" className={navClass(isBantuan)}>BANTUAN</Link>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenCS}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-semibold text-sm transition-colors"
            >
              <img
                src="/images/whatsapp.png"
                alt=""
                aria-hidden="true"
                width={20}
                height={20}
                className="w-5 h-5 object-contain shrink-0"
              />
              <span>Hubungi CS</span>
            </button>

            <Link
              href="/tiket-travel"
              className="hidden sm:inline-flex min-h-[44px] items-center justify-center px-5 py-2.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-semibold text-sm transition-colors"
            >
              Pesan Tiket
            </Link>
          </div>
        </div>

        <nav
          aria-label="Navigasi mobile"
          className="flex md:hidden items-center justify-between gap-1 pb-2.5 overflow-x-auto font-bold text-xs tracking-wide"
        >
          <Link href="/" className={navClass(isHome)}>BERANDA</Link>
          <Link href="/tiket-travel" className={navClass(isTiket)}>TIKET TRAVEL</Link>
          <Link href="/rental-mobil" className={navClass(isRental)}>RENTAL MOBIL</Link>
          <Link href="/cek-pesanan" className={navClass(isPesanan)}>CEK PESANAN</Link>
          <Link href="/bantuan" className={navClass(isBantuan)}>BANTUAN</Link>
        </nav>
      </div>
    </header>
  );
}
