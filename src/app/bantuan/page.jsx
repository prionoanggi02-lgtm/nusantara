'use client';

import { Suspense, useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Headset,
  PlusCircle,
  Search,
  HelpCircle,
  Send,
  Star,
  CheckCircle2,
  Clock,
  ChevronDown,
  MessageSquare,
  AlertCircle,
  Ticket,
} from 'lucide-react';
import CustomerShell, { useCSModal } from '@/components/CustomerShell';
import {
  TICKETS_KEY,
  TICKET_REPLIES_KEY,
  TICKET_CATEGORIES,
  addCustomerReply,
  findCustomerTickets,
  formatDateTimeId,
  getTicketReplies,
  getTickets,
  submitCustomerTicket,
  submitTicketCsat,
} from '@/lib/crmStorage';
import { PriorityBadge, StarRatingDisplay, TicketStatusBadge } from '@/components/crm/crmUi';

const STATUS_FLOW = ['Open', 'In Progress', 'Resolved', 'Closed'];

const FAQ_ITEMS = [
  {
    q: 'Bagaimana cara reschedule jadwal keberangkatan Tiket Travel?',
    a: 'Anda dapat mengajukan reschedule maksimal 6 jam sebelum keberangkatan melalui formulir Buat Tiket Bantuan (kategori Reschedule/Jadwal) dengan mencantumkan Kode Booking NST-... Anda. Tim CS akan memverifikasi ketersediaan kursi pada jadwal baru.',
  },
  {
    q: 'Bagaimana ketentuan pembatalan dan refund pembayaran?',
    a: 'Pembatalan yang diajukan lebih dari 12 jam sebelum keberangkatan dapat diproses refund sesuai metode pembayaran awal (Virtual Account atau QRIS). Estimasi pengembalian dana maksimal 1×24 jam hari kerja setelah tiket diverifikasi.',
  },
  {
    q: 'Apa saja syarat untuk rental mobil lepas kunci?',
    a: 'Penyewa wajib menyiapkan KTP asli, SIM A aktif, dan bukti reservasi resmi (NSR-...). Untuk kebutuhan dengan driver, Anda cukup menunjukkan kode booking saat serah terima atau penjemputan.',
  },
  {
    q: 'Berapa batas maksimal bagasi per penumpang Shuttle HiAce?',
    a: 'Setiap penumpang mendapatkan jatah 1 koper/tas ukuran kabin (maks. 15 kg) dan 1 tas jinjing kecil. Untuk barang bawaan berlebih atau paket titipan, silakan buat tiket kategori Pertanyaan Umum terlebih dahulu.',
  },
  {
    q: 'Bagaimana jika ada kendala armada atau barang tertinggal?',
    a: 'Segera buat tiket dengan kategori Kendala Armada atau pilih prioritas Tinggi (Urgent) dan cantumkan kode booking serta nomor kursi/unit. Tim operasional pool kami akan langsung menindaklanjuti.',
  },
];

function BantuanContent() {
  const { openCS } = useCSModal();
  const params = useSearchParams();

  const [activeTab, setActiveTab] = useState('buat'); // 'buat' | 'lacak' | 'faq'
  const [recentIds, setRecentIds] = useState([]);

  // Create Ticket Form State
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fBooking, setFBooking] = useState('');
  const [fCategory, setFCategory] = useState(TICKET_CATEGORIES[0]);
  const [fPriority, setFPriority] = useState('Medium');
  const [fSubject, setFSubject] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [formError, setFormError] = useState('');
  const [createdTicket, setCreatedTicket] = useState(null);

  // Track Ticket State
  const [searchQuery, setSearchQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [foundTickets, setFoundTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [allReplies, setAllReplies] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [replySuccess, setReplySuccess] = useState('');

  // CSAT State
  const [csatRating, setCsatRating] = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [csatFeedback, setCsatFeedback] = useState('');
  const [csatSavedMsg, setCsatSavedMsg] = useState('');

  // FAQ State
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  function loadRecentAndReplies() {
    const tks = getTickets();
    setRecentIds(
      [...tks]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map((t) => t.id)
    );
    setAllReplies(getTicketReplies());
  }

  function runSearch(qText) {
    const clean = String(qText || '').trim();
    if (!clean) return;
    const matches = findCustomerTickets(clean);
    setFoundTickets(matches);
    setSearched(true);
    setAllReplies(getTicketReplies());
    setSelectedId(matches[0]?.id || null);
    setReplySuccess('');
    setCsatSavedMsg('');
  }

  useEffect(() => {
    loadRecentAndReplies();

    const tabParam = params.get('tab');
    const qParam = params.get('q');
    const bookingParam = params.get('booking');
    const nameParam = params.get('name');
    const phoneParam = params.get('phone');
    const emailParam = params.get('email');

    if (bookingParam) setFBooking(bookingParam);
    if (nameParam) setFName(nameParam);
    if (phoneParam) setFPhone(phoneParam);
    if (emailParam) setFEmail(emailParam);

    if (tabParam === 'lacak' || qParam) {
      setActiveTab('lacak');
      if (qParam) {
        setSearchQuery(qParam);
        runSearch(qParam);
      }
    } else if (tabParam === 'faq') {
      setActiveTab('faq');
    } else if (tabParam === 'buat' || bookingParam) {
      setActiveTab('buat');
    }

    const onStorage = (e) => {
      if (e.key === TICKETS_KEY || e.key === TICKET_REPLIES_KEY) {
        loadRecentAndReplies();
        if (searchQuery.trim()) {
          const refreshed = findCustomerTickets(searchQuery);
          setFoundTickets(refreshed);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const selectedTicket = useMemo(
    () => foundTickets.find((t) => t.id === selectedId) || foundTickets[0] || null,
    [foundTickets, selectedId]
  );

  useEffect(() => {
    if (selectedTicket) {
      setCsatRating(selectedTicket.csatRating || 0);
      setCsatFeedback(selectedTicket.csatFeedback || '');
      setCsatSavedMsg('');
      setReplySuccess('');
    }
  }, [selectedTicket]);

  // Hide internal CS notes from customer view!
  const visibleReplies = useMemo(() => {
    if (!selectedTicket) return [];
    return allReplies
      .filter((r) => r.ticketId === selectedTicket.id && !r.isInternal)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [allReplies, selectedTicket]);

  function handleSubmitTicket(e) {
    e.preventDefault();
    setFormError('');
    if (!fName.trim() || !fPhone.trim() || !fSubject.trim() || !fDesc.trim()) {
      setFormError('Mohon lengkapi Nama, No. WhatsApp, Subjek, dan Deskripsi masalah.');
      return;
    }

    const { ticket } = submitCustomerTicket({
      name: fName,
      phone: fPhone,
      email: fEmail,
      bookingCode: fBooking,
      category: fCategory,
      priority: fPriority,
      subject: fSubject,
      description: fDesc,
    });

    setCreatedTicket(ticket);
    setFSubject('');
    setFDesc('');
    loadRecentAndReplies();
  }

  function handleSendCustomerReply(e) {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const { replies, tickets } = addCustomerReply(selectedTicket.id, selectedTicket.customerName, replyText);
    setAllReplies(replies);
    const updatedSelected = tickets.find((t) => t.id === selectedTicket.id);
    if (updatedSelected) {
      setFoundTickets((prev) => prev.map((t) => (t.id === updatedSelected.id ? updatedSelected : t)));
    }
    setReplyText('');
    setReplySuccess('Pesan balasan Anda telah dikirim ke tim CS.');
  }

  function handleSubmitRating(e) {
    e.preventDefault();
    if (!selectedTicket || csatRating < 1) return;
    const updatedTickets = submitTicketCsat(selectedTicket.id, csatRating, csatFeedback);
    const updatedSelected = updatedTickets.find((t) => t.id === selectedTicket.id);
    if (updatedSelected) {
      setFoundTickets((prev) => prev.map((t) => (t.id === updatedSelected.id ? updatedSelected : t)));
    }
    setCsatSavedMsg('Terima kasih! Penilaian kepuasan Anda telah tercatat.');
  }

  const canRate = selectedTicket && (selectedTicket.status === 'Resolved' || selectedTicket.status === 'Closed');

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Hero Header */}
      <div className="rounded-3xl bg-gradient-to-r from-royal-700 to-royal-800 text-white p-6 sm:p-10 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-cerulean-200 text-xs font-bold uppercase tracking-wider">
              <Headset className="w-3.5 h-3.5" aria-hidden="true" />
              Pusat Bantuan &amp; Helpdesk Pelanggan
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Ada Kendala Perjalanan atau Pemesanan?
            </h1>
            <p className="text-sm text-royal-100 leading-relaxed">
              Ajukan tiket keluhan atau bantuan secara langsung, pantau progres penanganan tim CS, dan berikan rating
              kepuasan layanan Nusantara Travel &amp; Rent Car.
            </p>
          </div>
          <button
            type="button"
            onClick={openCS}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-royal-800 hover:bg-cerulean-50 font-bold text-xs shadow-sm transition-colors shrink-0 self-start md:self-center"
          >
            <img src="/images/whatsapp.png" alt="" aria-hidden="true" width={18} height={18} className="w-4 h-4 object-contain" />
            <span>Chat WhatsApp CS</span>
          </button>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-royal-100 shadow-sm">
        {[
          { key: 'buat', label: 'Buat Tiket Bantuan', icon: PlusCircle },
          { key: 'lacak', label: 'Lacak & Balas Tiket', icon: Search },
          { key: 'faq', label: 'FAQ Singkat', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                active
                  ? 'bg-royal-700 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-royal-50 hover:text-royal-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BUAT TIKET */}
      {activeTab === 'buat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-royal-100 shadow-sm p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl font-black text-royal-800">Formulir Tiket Keluhan / Bantuan</h2>
              <p className="text-xs text-slate-600 mt-1">
                Laporan Anda otomatis masuk ke sistem Helpdesk kami dan mendapatkan nomor tiket untuk pelacakan.
              </p>
            </div>

            {createdTicket && (
              <div
                role="status"
                className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 animate-fade-in"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-emerald-900">Tiket Berhasil Diajukan!</h3>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Nomor tiket Anda adalah{' '}
                      <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">
                        {createdTicket.id}
                      </strong>
                      . Simpan nomor ini atau gunakan No. WhatsApp Anda untuk memantau balasan dari tim CS kami.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pl-9">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery(createdTicket.id);
                      setActiveTab('lacak');
                      runSearch(createdTicket.id);
                    }}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold"
                  >
                    Lacak Tiket {createdTicket.id}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatedTicket(null)}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 text-xs font-bold"
                  >
                    Buat Tiket Lain
                  </button>
                </div>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cust-tkt-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    id="cust-tkt-name"
                    type="text"
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    required
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  />
                </div>
                <div>
                  <label htmlFor="cust-tkt-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    No. WhatsApp / HP *
                  </label>
                  <input
                    id="cust-tkt-phone"
                    type="text"
                    value={fPhone}
                    onChange={(e) => setFPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    required
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cust-tkt-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    id="cust-tkt-email"
                    type="email"
                    value={fEmail}
                    onChange={(e) => setFEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  />
                </div>
                <div>
                  <label htmlFor="cust-tkt-booking" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kode Booking (Opsional)
                  </label>
                  <input
                    id="cust-tkt-booking"
                    type="text"
                    value={fBooking}
                    onChange={(e) => setFBooking(e.target.value)}
                    placeholder="NST-... atau NSR-..."
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cust-tkt-cat" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kategori Kendala *
                  </label>
                  <select
                    id="cust-tkt-cat"
                    value={fCategory}
                    onChange={(e) => setFCategory(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    {TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cust-tkt-prio" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tingkat Urgensi
                  </label>
                  <select
                    id="cust-tkt-prio"
                    value={fPriority}
                    onChange={(e) => setFPriority(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    <option value="Low">Rendah (Pertanyaan Umum)</option>
                    <option value="Medium">Sedang (Standar)</option>
                    <option value="High">Tinggi (Keberangkatan Hari Ini)</option>
                    <option value="Urgent">Darurat (Kendala di Perjalanan)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cust-tkt-subject" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Subjek / Ringkasan Kendala *
                </label>
                <input
                  id="cust-tkt-subject"
                  type="text"
                  value={fSubject}
                  onChange={(e) => setFSubject(e.target.value)}
                  placeholder="Contoh: Ingin reschedule jadwal shuttle jam 09:00 ke 15:00"
                  required
                  className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                />
              </div>

              <div>
                <label htmlFor="cust-tkt-desc" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Deskripsi Lengkap *
                </label>
                <textarea
                  id="cust-tkt-desc"
                  rows={4}
                  value={fDesc}
                  onChange={(e) => setFDesc(e.target.value)}
                  placeholder="Ceritakan detail kendala, tanggal perjalanan, atau bantuan yang Anda perlukan..."
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                />
              </div>

              <button
                type="submit"
                className="min-h-[48px] w-full sm:w-auto px-7 py-3 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Kirim Tiket Bantuan</span>
              </button>
            </form>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-royal-100 p-6 space-y-4">
              <h3 className="text-sm font-black text-royal-800 uppercase tracking-wider">Alur Penanganan Tiket</h3>
              <ol className="space-y-3 text-xs text-slate-700">
                {[
                  { title: '1. Open', desc: 'Tiket Anda diterima sistem dan menunggu ditinjau CS.' },
                  { title: '2. In Progress', desc: 'Tim CS & pool sedang menindaklanjuti kendala Anda.' },
                  { title: '3. Resolved', desc: 'Solusi telah diberikan; Anda dapat memberi rating CSAT.' },
                  { title: '4. Closed', desc: 'Penanganan selesai dan tercatat di riwayat layanan Anda.' },
                ].map((step) => (
                  <li key={step.title} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cerulean-500 mt-1.5 shrink-0" aria-hidden="true" />
                    <div>
                      <strong className="text-royal-800 block">{step.title}</strong>
                      <span className="text-slate-600">{step.desc}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-royal-50 rounded-3xl border border-royal-200 p-6 space-y-2">
              <span className="text-xs font-extrabold text-royal-800 uppercase tracking-wider block">Target SLA Layanan</span>
              <p className="text-2xl font-black font-mono text-royal-700">≤ 8 Jam</p>
              <p className="text-xs text-royal-700/80 leading-relaxed">
                Komitmen rata-rata waktu penyelesaian laporan pelanggan setiap hari pukul 06.00 – 22.00 WIB.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: LACAK & BALAS TIKET */}
      {activeTab === 'lacak' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-royal-100 shadow-sm p-5 sm:p-6 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSearch(searchQuery);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <label htmlFor="track-ticket-input" className="sr-only">
                Nomor Tiket, Kode Booking, atau Nomor WhatsApp
              </label>
              <input
                id="track-ticket-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Masukkan Nomor Tiket (#TKT-001), Kode Booking, atau No. WhatsApp"
                className="flex-1 min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
              />
              <button
                type="submit"
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Lacak Tiket</span>
              </button>
            </form>

            {recentIds.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">
                  Contoh Tiket:
                </span>
                {recentIds.map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tid);
                      runSearch(tid);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-royal-50 hover:bg-cerulean-50 border border-royal-200 text-xs font-mono font-bold text-royal-800 transition-colors"
                  >
                    {tid}
                  </button>
                ))}
              </div>
            )}
          </div>

          {searched && foundTickets.length === 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-2">
              <Ticket className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
              <h3 className="text-base font-black text-slate-900">Tiket Tidak Ditemukan</h3>
              <p className="text-xs text-slate-600">
                Tidak ada tiket yang cocok dengan <strong className="font-mono">{searchQuery}</strong>. Pastikan nomor
                tiket atau WhatsApp sudah benar.
              </p>
            </div>
          )}

          {searched && foundTickets.length > 0 && selectedTicket && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {foundTickets.length > 1 && (
                <div className="lg:col-span-4 space-y-2">
                  <span className="text-xs font-extrabold text-royal-800 uppercase tracking-wider block px-1">
                    Ditemukan {foundTickets.length} Tiket
                  </span>
                  {foundTickets.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedId(t.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-colors space-y-1.5 ${
                        selectedTicket.id === t.id
                          ? 'bg-royal-50 border-royal-400 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-cerulean-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-black text-xs text-royal-700">{t.id}</span>
                        <TicketStatusBadge status={t.status} />
                      </div>
                      <p className="text-xs font-bold text-slate-900 line-clamp-2">{t.subject}</p>
                      <span className="text-[11px] text-slate-500 block">{formatDateTimeId(t.createdAt)}</span>
                    </button>
                  ))}
                </div>
              )}

              <div
                className={`${
                  foundTickets.length > 1 ? 'lg:col-span-8' : 'lg:col-span-12'
                } bg-white rounded-3xl border border-royal-100 shadow-sm overflow-hidden`}
              >
                {/* Ticket Header */}
                <div className="p-5 sm:p-6 bg-gradient-to-r from-royal-700 to-royal-800 text-white space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-cerulean-500">
                        {selectedTicket.id}
                      </span>
                      <span className="text-xs text-cerulean-100 font-semibold">{selectedTicket.category}</span>
                      <PriorityBadge priority={selectedTicket.priority} />
                    </div>
                    <TicketStatusBadge status={selectedTicket.status} />
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">{selectedTicket.subject}</h3>
                  <p className="text-xs text-royal-100">
                    Pelapor: <strong className="text-white">{selectedTicket.customerName}</strong> •{' '}
                    {formatDateTimeId(selectedTicket.createdAt)}
                    {selectedTicket.bookingCode ? ` • Booking: ${selectedTicket.bookingCode}` : ''}
                  </p>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  {/* Status Progress Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STATUS_FLOW.map((st, idx) => {
                      const currentIdx = STATUS_FLOW.indexOf(selectedTicket.status);
                      const isDone = idx <= currentIdx;
                      return (
                        <div
                          key={st}
                          className={`p-2.5 rounded-xl border text-center text-xs font-bold ${
                            idx === currentIdx
                              ? 'bg-royal-700 text-white border-royal-700'
                              : isDone
                              ? 'bg-cerulean-50 text-cerulean-800 border-cerulean-200'
                              : 'bg-slate-50 text-slate-400 border-slate-200'
                          }`}
                        >
                          {idx + 1}. {st}
                        </div>
                      );
                    })}
                  </div>

                  {/* Description */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                      Laporan Anda
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{selectedTicket.description}</p>
                  </div>

                  {/* CSAT Rating (Resolved / Closed) */}
                  {canRate && (
                    <form
                      onSubmit={handleSubmitRating}
                      className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-cerulean-50/60 border border-amber-200 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900">
                            Bagaimana Kepuasan Anda atas Penanganan Kami?
                          </h4>
                          <p className="text-[11px] text-slate-600">
                            Penilaian Anda membantu kami meningkatkan kualitas layanan Nusantara Travel &amp; Rent Car.
                          </p>
                        </div>
                        {selectedTicket.csatRating && (
                          <StarRatingDisplay value={selectedTicket.csatRating} size="md" />
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= (hoverStar || csatRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoverStar(star)}
                              onMouseLeave={() => setHoverStar(0)}
                              onClick={() => setCsatRating(star)}
                              aria-label={`Beri ${star} bintang`}
                              className="p-1.5 rounded-lg hover:bg-white transition-colors"
                            >
                              <Star
                                className={`w-7 h-7 transition-colors ${
                                  active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={csatFeedback}
                          onChange={(e) => setCsatFeedback(e.target.value)}
                          placeholder="Tulis ulasan singkat Anda (opsional)..."
                          className="flex-1 px-3.5 py-2.5 bg-white border border-amber-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                        />
                        <button
                          type="submit"
                          disabled={csatRating < 1}
                          className="min-h-[40px] px-5 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 disabled:bg-slate-300 text-white text-xs font-bold shrink-0"
                        >
                          Kirim Rating
                        </button>
                      </div>

                      {csatSavedMsg && (
                        <p role="status" className="text-xs font-bold text-emerald-700">
                          ✓ {csatSavedMsg}
                        </p>
                      )}
                    </form>
                  )}

                  {/* Conversation Timeline */}
                  <div className="space-y-3">
                    <span className="text-xs font-extrabold text-royal-800 uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-cerulean-600" aria-hidden="true" />
                      Percakapan dengan Tim CS
                    </span>

                    <div className="space-y-2.5">
                      {visibleReplies.length === 0 ? (
                        <p className="text-xs text-slate-500 italic p-4 rounded-2xl border border-dashed border-slate-300 text-center">
                          Belum ada balasan dari tim CS. Mohon menunggu sebentar.
                        </p>
                      ) : (
                        visibleReplies.map((r) => {
                          if (r.senderRole === 'system') {
                            return (
                              <div key={r.id} className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 py-1">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                <span>{r.message}</span>
                              </div>
                            );
                          }
                          const isAgent = r.senderRole === 'agent';
                          return (
                            <div
                              key={r.id}
                              className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                                isAgent
                                  ? 'bg-royal-50 border-royal-200 mr-6'
                                  : 'bg-cerulean-50/70 border-cerulean-200 ml-6'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-extrabold text-slate-900">
                                  {isAgent ? `${r.senderName} (Tim CS)` : `${r.senderName} (Anda)`}
                                </span>
                                <span className="text-[10px] text-slate-500">{formatDateTimeId(r.createdAt)}</span>
                              </div>
                              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{r.message}</p>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Customer Reply Form */}
                    {selectedTicket.status !== 'Closed' && (
                      <form onSubmit={handleSendCustomerReply} className="pt-2 space-y-2">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Tulis pesan atau informasi tambahan untuk tim CS..."
                            className="flex-1 min-h-[42px] px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                          />
                          <button
                            type="submit"
                            disabled={!replyText.trim()}
                            className="min-h-[42px] px-5 py-2 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                          >
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Kirim Balasan</span>
                          </button>
                        </div>
                        {replySuccess && (
                          <p role="status" className="text-xs font-semibold text-emerald-700">
                            ✓ {replySuccess}
                          </p>
                        )}
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FAQ */}
      {activeTab === 'faq' && (
        <div className="bg-white rounded-3xl border border-royal-100 shadow-sm overflow-hidden divide-y divide-slate-100">
          <div className="p-6 bg-royal-50/60">
            <h2 className="text-lg font-black text-royal-800">Pertanyaan yang Sering Diajukan (FAQ)</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Temukan jawaban cepat seputar jadwal shuttle, pembatalan, refund, dan ketentuan rental mobil.
            </p>
          </div>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-royal-50/30 transition-colors"
                >
                  <span className="text-sm font-extrabold text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-royal-700 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function BantuanPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat Pusat Bantuan...</div>}>
        <BantuanContent />
      </Suspense>
    </CustomerShell>
  );
}
