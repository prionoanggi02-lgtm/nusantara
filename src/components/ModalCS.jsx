'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X, Headset, Search } from 'lucide-react';

export default function ModalCS({ open, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement;
    closeBtnRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-slate-900/60 z-50 transition-opacity"
      />
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cs-title"
          className="pointer-events-auto relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-fade-in"
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup modal Customer Service"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto flex items-center justify-center mb-3">
              <img
                src="/images/whatsapp.png"
                alt="WhatsApp Customer Service"
                width={64}
                height={64}
                className="w-16 h-16 object-contain"
              />
            </div>
            <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200 mb-2">
              Layanan CS Operasional Setiap Hari
            </span>
            <h3 id="modal-cs-title" className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Hubungi Customer Service
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Tim Nusantara Travel &amp; Rent Car siap membantu kendala reservasi dan konfirmasi tiket Anda.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href="https://wa.me/6282214201992?text=Halo%20Nusantara%20Travel%20%26%20Rent%20Car,%20saya%20ingin%20bertanya%20mengenai%20layanan%20travel%20dan%20rental"
              target="_blank"
              rel="noreferrer"
              className="min-h-[56px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/whatsapp.png"
                  alt=""
                  aria-hidden="true"
                  width={40}
                  height={40}
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div>
                  <span className="text-sm font-bold text-slate-900 block">WhatsApp Resmi CS</span>
                  <span className="text-xs text-slate-600 block">0822-1420-1992 • Operasional 06.00 - 22.00 WIB</span>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-white px-3.5 py-2 rounded-lg border border-emerald-200 shrink-0">
                Buka Chat
              </span>
            </a>

            <Link
              href="/bantuan?tab=buat"
              onClick={onClose}
              className="min-h-[56px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-royal-50 hover:bg-royal-100 border border-royal-200 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-royal-700 text-white flex items-center justify-center shrink-0">
                  <Headset className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-sm font-bold text-royal-900 block">Buat Tiket Keluhan / Bantuan</span>
                  <span className="text-xs text-slate-600 block">Tercatat resmi &amp; pantau progres penanganan CS</span>
                </div>
              </div>
              <span className="text-xs font-bold text-royal-700 bg-white px-3.5 py-2 rounded-lg border border-royal-200 shrink-0">
                Ajukan
              </span>
            </Link>

            <Link
              href="/bantuan?tab=lacak"
              onClick={onClose}
              className="min-h-[52px] flex items-center justify-center gap-2 p-3 rounded-2xl bg-cerulean-50 hover:bg-cerulean-100 border border-cerulean-200 text-cerulean-800 font-bold text-xs transition-colors"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Sudah punya nomor tiket? Lacak &amp; Balas Tiket</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
