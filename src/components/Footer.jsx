'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <>
      <footer className="no-print bg-white text-slate-600 pt-16 pb-24 sm:pb-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12 items-start">
            <div className="space-y-4 max-w-lg">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 flex items-center justify-center shrink-0">
                  <img
                    src="/images/logo.png"
                    alt="Logo Nusantara Travel & Rent Car"
                    width={56}
                    height={56}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <span className="text-lg font-extrabold text-slate-900 tracking-tight block">NUSANTARA</span>
                  <span className="text-xs text-sky-700 font-semibold">Travel &amp; Rent Car Resmi</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Layanan transportasi travel shuttle executive dan rental armada PT Nusantara Travel &amp; Rent Car untuk rute
                Jakarta, Bekasi, Cirebon, dan Kuningan.
              </p>
            </div>

            <div className="md:justify-self-end w-full max-w-sm">
              <h4 className="text-sm font-bold text-slate-900 tracking-wider uppercase mb-4">Pusat Bantuan CS</h4>
              <div className="space-y-3 text-sm">
                <a
                  href="https://wa.me/6282214201992"
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] flex items-center gap-3.5 p-3.5 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-200 transition-colors"
                >
                  <img
                    src="/images/whatsapp.png"
                    alt=""
                    aria-hidden="true"
                    width={36}
                    height={36}
                    className="w-9 h-9 object-contain shrink-0"
                  />
                  <div>
                    <span className="text-xs text-slate-600 block">WhatsApp Resmi CS:</span>
                    <span className="text-base font-extrabold text-emerald-700 block">0822-1420-1992</span>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 text-xs text-slate-600 text-center">
            © 2026 PT Nusantara Travel &amp; Rent Car. Seluruh Hak Cipta Dilindungi.
          </div>
        </div>
      </footer>

      <Link
        href="/admin/login"
        className="no-print fixed bottom-5 right-5 z-40 min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3562] hover:bg-[#0A2547] text-white font-bold text-xs shadow-lg border border-white/15 transition-colors"
      >
        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Portal Admin</span>
      </Link>
    </>
  );
}
