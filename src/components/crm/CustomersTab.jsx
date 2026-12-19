'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Search,
  UserPlus,
  X,
  Phone,
  Mail,
  MapPin,
  ClipboardList,
  Ticket,
  PlusCircle,
  Pencil,
  ExternalLink,
  Star,
} from 'lucide-react';
import { formatRupiah } from '@/lib/storage';
import { CUSTOMER_SEGMENTS, formatDateTimeId, getCustomerBookings } from '@/lib/crmStorage';
import { PriorityBadge, SegmentBadge, StarRatingDisplay, TicketStatusBadge } from './crmUi';

export default function CustomersTab({
  customers,
  bookings,
  tickets,
  onSaveCustomer,
  onOpenTicketDetail,
  onCreateTicketForCustomer,
}) {
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');

  // Profile Detail Modal
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [profileTab, setProfileTab] = useState('tickets');

  // Add / Edit Customer Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fSegment, setFSegment] = useState('Regular');
  const [fAddress, setFAddress] = useState('');
  const [fNotes, setFNotes] = useState('');

  useEffect(() => {
    if (!selectedCustomerId && !formOpen) return;
    function onKey(e) {
      if (e.key === 'Escape') {
        if (formOpen) setFormOpen(false);
        else setSelectedCustomerId(null);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCustomerId, formOpen]);

  const enrichedCustomers = useMemo(() => {
    return customers.map((c) => {
      const custBookings = getCustomerBookings(c, bookings);
      const totalSpent = custBookings
        .filter((b) => b.status === 'Dikonfirmasi' || b.status === 'Selesai')
        .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
      const custTickets = tickets
        .filter((t) => t.customerId === c.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const openTickets = custTickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length;
      const rated = custTickets.filter((t) => typeof t.csatRating === 'number');
      const avgRating = rated.length > 0 ? rated.reduce((s, t) => s + t.csatRating, 0) / rated.length : null;
      return {
        ...c,
        bookings: custBookings,
        totalSpent,
        tickets: custTickets,
        openTickets,
        avgRating,
      };
    });
  }, [customers, bookings, tickets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter((c) => {
      const matchSeg = segmentFilter === 'all' || c.segment === segmentFilter;
      const matchQ =
        !q ||
        String(c.id).toLowerCase().includes(q) ||
        String(c.name).toLowerCase().includes(q) ||
        String(c.phone).toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q);
      return matchSeg && matchQ;
    });
  }, [enrichedCustomers, segmentFilter, search]);

  const selectedCustomer = useMemo(
    () => enrichedCustomers.find((c) => c.id === selectedCustomerId) || null,
    [enrichedCustomers, selectedCustomerId]
  );

  function openAddModal() {
    setEditId(null);
    setFName('');
    setFPhone('');
    setFEmail('');
    setFSegment('Regular');
    setFAddress('');
    setFNotes('');
    setFormOpen(true);
  }

  function openEditModal(c) {
    setEditId(c.id);
    setFName(c.name || '');
    setFPhone(c.phone || '');
    setFEmail(c.email || '');
    setFSegment(c.segment || 'Regular');
    setFAddress(c.address || '');
    setFNotes(c.notes || '');
    setFormOpen(true);
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!fName.trim() || !fPhone.trim()) return;
    onSaveCustomer({
      id: editId,
      name: fName.trim(),
      phone: fPhone.trim(),
      email: fEmail.trim(),
      segment: fSegment,
      address: fAddress.trim(),
      notes: fNotes.trim(),
    });
    setFormOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-royal-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSegmentFilter('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              segmentFilter === 'all'
                ? 'bg-royal-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-royal-50 hover:text-royal-700'
            }`}
          >
            Semua ({customers.length})
          </button>
          {CUSTOMER_SEGMENTS.map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                segmentFilter === seg
                  ? 'bg-royal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-royal-50 hover:text-royal-700'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative w-full sm:w-64">
            <label htmlFor="crm-cust-search" className="sr-only">
              Cari pelanggan
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="crm-cust-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, HP, atau ID..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
            />
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 text-white font-bold text-xs transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Pelanggan</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-royal-100 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-royal-100 bg-gradient-to-r from-royal-50 to-cerulean-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-royal-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-cerulean-600" aria-hidden="true" />
              <span>Database Pelanggan Terintegrasi (CRM 360°)</span>
            </h2>
            <p className="text-xs text-royal-700/80 mt-0.5">
              Tersinkronisasi otomatis dengan Data Pesanan &amp; riwayat tiket keluhan Helpdesk.
            </p>
          </div>
          <span className="text-xs font-bold text-royal-700 bg-white px-3 py-1.5 rounded-xl border border-royal-200 self-start sm:self-auto">
            {filtered.length} Pelanggan
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-bold text-slate-900">Tidak ada pelanggan ditemukan.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSegmentFilter('all');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[11px] font-extrabold text-royal-800 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Pelanggan</th>
                  <th className="px-5 py-3.5">Kontak</th>
                  <th className="px-5 py-3.5">Segmen</th>
                  <th className="px-5 py-3.5">Transaksi</th>
                  <th className="px-5 py-3.5">Riwayat Tiket</th>
                  <th className="px-5 py-3.5">Rating Rata-rata</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-royal-50/40 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-mono text-[11px] font-bold text-cerulean-700 block">{c.id}</span>
                      <span className="font-extrabold text-slate-900 block">{c.name}</span>
                      <span className="text-[11px] text-slate-500 block">{c.address || '-'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-slate-800 font-semibold block">{c.phone}</span>
                      <span className="text-[11px] text-slate-500 block">{c.email || '-'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <SegmentBadge segment={c.segment} />
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono font-black text-slate-900 block">
                        {formatRupiah(c.totalSpent)}
                      </span>
                      <span className="text-[11px] text-slate-500 block">{c.bookings.length} pesanan</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-slate-900 block">{c.tickets.length} tiket</span>
                      {c.openTickets > 0 ? (
                        <span className="text-[11px] font-bold text-cerulean-700 block">
                          {c.openTickets} masih aktif
                        </span>
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-semibold block">Semua selesai</span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {c.avgRating ? (
                        <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {c.avgRating.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">-</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId(c.id);
                            setProfileTab('tickets');
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-bold text-xs transition-colors"
                        >
                          Profil &amp; Tiket
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          aria-label={`Edit profil ${c.name}`}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail / Profil Pelanggan */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-customer-profile-title"
            className="bg-white rounded-3xl border border-royal-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-fade-in"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-royal-700 to-royal-800 text-white flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-cerulean-500 text-white font-black text-base flex items-center justify-center shrink-0">
                  {String(selectedCustomer.name || 'P')
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white/15">
                      {selectedCustomer.id}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-cerulean-500/90 text-white">
                      {selectedCustomer.segment}
                    </span>
                  </div>
                  <h3 id="modal-customer-profile-title" className="text-lg font-black truncate">
                    {selectedCustomer.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-royal-100 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      {selectedCustomer.phone}
                    </span>
                    {selectedCustomer.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        {selectedCustomer.email}
                      </span>
                    )}
                    {selectedCustomer.address && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        {selectedCustomer.address}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                aria-label="Tutup profil pelanggan"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-royal-50/50 shrink-0">
              <div className="p-3.5 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total Belanja
                </span>
                <span className="text-sm sm:text-base font-black font-mono text-royal-800">
                  {formatRupiah(selectedCustomer.totalSpent)}
                </span>
              </div>
              <div className="p-3.5 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total Pesanan
                </span>
                <span className="text-sm sm:text-base font-black font-mono text-royal-800">
                  {selectedCustomer.bookings.length}
                </span>
              </div>
              <div className="p-3.5 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total Tiket CS
                </span>
                <span className="text-sm sm:text-base font-black font-mono text-cerulean-700">
                  {selectedCustomer.tickets.length}
                </span>
              </div>
            </div>

            {/* Profile Inner Tabs */}
            <div className="px-5 pt-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProfileTab('tickets')}
                  className={`pb-3 px-3 text-xs font-extrabold border-b-2 inline-flex items-center gap-1.5 transition-colors ${
                    profileTab === 'tickets'
                      ? 'border-cerulean-500 text-royal-800'
                      : 'border-transparent text-slate-500 hover:text-royal-700'
                  }`}
                >
                  <Ticket className="w-4 h-4" aria-hidden="true" />
                  <span>Riwayat Tiket / Keluhan ({selectedCustomer.tickets.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTab('orders')}
                  className={`pb-3 px-3 text-xs font-extrabold border-b-2 inline-flex items-center gap-1.5 transition-colors ${
                    profileTab === 'orders'
                      ? 'border-cerulean-500 text-royal-800'
                      : 'border-transparent text-slate-500 hover:text-royal-700'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  <span>Riwayat Pesanan ({selectedCustomer.bookings.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const cid = selectedCustomer.id;
                  setSelectedCustomerId(null);
                  onCreateTicketForCustomer?.(cid);
                }}
                className="mb-2.5 min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 text-white text-[11px] font-bold"
              >
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buat Tiket</span>
              </button>
            </div>

            {/* Inner Tab Content */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
              {selectedCustomer.notes && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong className="text-royal-800">Catatan CRM:</strong> {selectedCustomer.notes}
                </div>
              )}

              {profileTab === 'tickets' ? (
                selectedCustomer.tickets.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 space-y-2">
                    <p className="text-sm font-bold text-slate-800">Belum ada riwayat tiket/keluhan.</p>
                    <p className="text-xs text-slate-500">Pelanggan ini belum memiliki laporan di sistem Helpdesk.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedCustomer.tickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-cerulean-300 bg-white transition-colors space-y-2"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-black text-xs text-royal-700">{t.id}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-royal-50 text-royal-700 border border-royal-100">
                                {t.category}
                              </span>
                              <PriorityBadge priority={t.priority} />
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900">{t.subject}</h4>
                          </div>
                          <TicketStatusBadge status={t.status} />
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-2">{t.description}</p>

                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                            <span>{formatDateTimeId(t.createdAt)}</span>
                            <StarRatingDisplay value={t.csatRating} />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCustomerId(null);
                              onOpenTicketDetail?.(t.id);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-cerulean-700 hover:text-royal-800"
                          >
                            <span>Buka Detail Tiket</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : selectedCustomer.bookings.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 space-y-1">
                  <p className="text-sm font-bold text-slate-800">Belum ada riwayat pesanan.</p>
                  <p className="text-xs text-slate-500">Pesanan Travel atau Rental pelanggan akan tampil di sini.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedCustomer.bookings.map((b) => (
                    <div key={b.id} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-black text-xs text-royal-700">{b.id}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            b.status === 'Selesai'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : b.status === 'Dikonfirmasi'
                              ? 'bg-cerulean-50 text-cerulean-800 border-cerulean-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{b.serviceName}</p>
                      <p className="text-xs text-slate-600">{b.schedule}</p>
                      <div className="flex items-center justify-between pt-1.5 text-xs">
                        <span className="text-slate-500">{b.paymentMethod}</span>
                        <span className="font-mono font-black text-slate-900">{formatRupiah(b.totalPrice)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Pelanggan */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-cust-form-title"
            className="bg-white rounded-3xl border border-royal-200 shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-fade-in"
          >
            <div className="p-5 bg-royal-700 text-white flex items-center justify-between rounded-t-3xl">
              <h3 id="modal-cust-form-title" className="text-base font-black">
                {editId ? 'Edit Profil Pelanggan' : 'Tambah Pelanggan Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Tutup form pelanggan"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    No. WhatsApp / HP *
                  </label>
                  <input
                    type="text"
                    value={fPhone}
                    onChange={(e) => setFPhone(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Segmen
                  </label>
                  <select
                    value={fSegment}
                    onChange={(e) => setFSegment(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  >
                    {CUSTOMER_SEGMENTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Email</label>
                <input
                  type="email"
                  value={fEmail}
                  onChange={(e) => setFEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Domisili / Alamat
                </label>
                <input
                  type="text"
                  value={fAddress}
                  onChange={(e) => setFAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Catatan CRM
                </label>
                <textarea
                  rows={2}
                  value={fNotes}
                  onChange={(e) => setFNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold"
                >
                  {editId ? 'Simpan Perubahan' : 'Tambah Pelanggan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
