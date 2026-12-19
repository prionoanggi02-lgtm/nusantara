'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  PlusCircle,
  Search,
  X,
  MessageSquare,
  Send,
  Star,
  Clock,
  CheckCircle2,
  UserCheck,
  Lock,
  Eye,
  Trash2,
  Ticket,
  AlertCircle,
} from 'lucide-react';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  formatDateTimeId,
  getCustomerBookings,
  getNextTicketId,
} from '@/lib/crmStorage';
import { PriorityBadge, StarRatingDisplay, TicketStatusBadge } from './crmUi';

const STATUS_FLOW = ['Open', 'In Progress', 'Resolved', 'Closed'];
const CS_AGENTS = ['CS Raka', 'CS Dinda', 'CS Bayu', 'Admin Operasional'];

export default function HelpdeskTicketsTab({
  tickets,
  replies,
  customers,
  bookings,
  adminName,
  onCreateTicket,
  onUpdateTicket,
  onAddReply,
  onDeleteTicket,
  initialTicketId,
  initialCustomerId,
  onClearInitial,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Create Ticket Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formBookingCode, setFormBookingCode] = useState('');
  const [formCategory, setFormCategory] = useState(TICKET_CATEGORIES[0]);
  const [formPriority, setFormPriority] = useState('Medium');
  const [formSubject, setFormSubject] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formAssigned, setFormAssigned] = useState(CS_AGENTS[0]);
  const [formError, setFormError] = useState('');

  // Detail Ticket Modal
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyRole, setReplyRole] = useState('agent');
  const [replyInternal, setReplyInternal] = useState(false);
  const [csatDraft, setCsatDraft] = useState(0);
  const [csatFeedbackDraft, setCsatFeedbackDraft] = useState('');
  const [hoverStar, setHoverStar] = useState(0);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  // Allow opening a ticket or pre-filled create modal directly from Customers tab
  useEffect(() => {
    if (initialTicketId) {
      setSelectedTicketId(initialTicketId);
      onClearInitial?.();
    } else if (initialCustomerId) {
      setFormCustomerId(initialCustomerId);
      setFormBookingCode('');
      setFormError('');
      setCreateOpen(true);
      onClearInitial?.();
    }
  }, [initialTicketId, initialCustomerId, onClearInitial]);

  useEffect(() => {
    if (selectedTicket) {
      setCsatDraft(selectedTicket.csatRating || 0);
      setCsatFeedbackDraft(selectedTicket.csatFeedback || '');
      setReplyText('');
      setReplyInternal(false);
      setReplyRole('agent');
    }
  }, [selectedTicket]);

  // Close modals with Escape
  useEffect(() => {
    if (!createOpen && !selectedTicketId) return;
    function onKey(e) {
      if (e.key === 'Escape') {
        if (selectedTicketId) setSelectedTicketId(null);
        else if (createOpen) setCreateOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createOpen, selectedTicketId]);

  const nextTicketId = useMemo(() => getNextTicketId(tickets), [tickets]);

  const selectedFormCustomer = useMemo(
    () => customers.find((c) => c.id === formCustomerId) || null,
    [customers, formCustomerId]
  );

  const customerRelatedBookings = useMemo(
    () => getCustomerBookings(selectedFormCustomer, bookings),
    [selectedFormCustomer, bookings]
  );

  const counts = useMemo(
    () => ({
      Open: tickets.filter((t) => t.status === 'Open').length,
      'In Progress': tickets.filter((t) => t.status === 'In Progress').length,
      Resolved: tickets.filter((t) => t.status === 'Resolved').length,
      Closed: tickets.filter((t) => t.status === 'Closed').length,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...tickets]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((t) => {
        const matchStatus = statusFilter === 'all' || t.status === statusFilter;
        const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
        const matchQ =
          !q ||
          String(t.id).toLowerCase().includes(q) ||
          String(t.customerName).toLowerCase().includes(q) ||
          String(t.subject).toLowerCase().includes(q) ||
          String(t.category).toLowerCase().includes(q) ||
          String(t.bookingCode || '').toLowerCase().includes(q);
        return matchStatus && matchPriority && matchQ;
      });
  }, [tickets, statusFilter, priorityFilter, search]);

  const selectedReplies = useMemo(
    () =>
      replies
        .filter((r) => r.ticketId === selectedTicketId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [replies, selectedTicketId]
  );

  function openCreateModal() {
    setFormCustomerId(customers[0]?.id || '');
    setFormBookingCode('');
    setFormCategory(TICKET_CATEGORIES[0]);
    setFormPriority('Medium');
    setFormSubject('');
    setFormDesc('');
    setFormAssigned(CS_AGENTS[0]);
    setFormError('');
    setCreateOpen(true);
  }

  function handleSubmitCreate(e) {
    e.preventDefault();
    if (!formCustomerId) {
      setFormError('Silakan pilih pelanggan dari database terlebih dahulu.');
      return;
    }
    if (!formSubject.trim() || !formDesc.trim()) {
      setFormError('Subjek dan deskripsi masalah wajib diisi.');
      return;
    }
    const cust = customers.find((c) => c.id === formCustomerId);
    const created = onCreateTicket({
      customerId: formCustomerId,
      customerName: cust?.name || 'Pelanggan',
      bookingCode: formBookingCode,
      category: formCategory,
      priority: formPriority,
      subject: formSubject.trim(),
      description: formDesc.trim(),
      assignedTo: formAssigned,
    });
    setCreateOpen(false);
    if (created?.id) setSelectedTicketId(created.id);
  }

  function handleStatusChange(newStatus) {
    if (!selectedTicket || selectedTicket.status === newStatus) return;
    const nowIso = new Date().toISOString();
    const isFinished = newStatus === 'Resolved' || newStatus === 'Closed';
    onUpdateTicket(selectedTicket.id, {
      status: newStatus,
      updatedAt: nowIso,
      resolvedAt: isFinished ? selectedTicket.resolvedAt || nowIso : null,
    });
    onAddReply({
      ticketId: selectedTicket.id,
      senderRole: 'system',
      senderName: 'Sistem Helpdesk',
      message: `Status tiket diubah dari "${selectedTicket.status}" menjadi "${newStatus}" oleh ${adminName || 'Admin'}.`,
      isInternal: false,
    });
  }

  function handlePriorityChange(newPriority) {
    if (!selectedTicket || selectedTicket.priority === newPriority) return;
    onUpdateTicket(selectedTicket.id, { priority: newPriority, updatedAt: new Date().toISOString() });
  }

  function handleAgentChange(newAgent) {
    if (!selectedTicket || selectedTicket.assignedTo === newAgent) return;
    onUpdateTicket(selectedTicket.id, { assignedTo: newAgent, updatedAt: new Date().toISOString() });
  }

  function handleSendReply(e) {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const senderName =
      replyRole === 'customer' ? selectedTicket.customerName : adminName || selectedTicket.assignedTo || 'CS Admin';
    onAddReply({
      ticketId: selectedTicket.id,
      senderRole: replyRole,
      senderName,
      message: replyText.trim(),
      isInternal: replyRole === 'agent' ? replyInternal : false,
    });
    setReplyText('');
    setReplyInternal(false);
  }

  function handleSaveCsat(e) {
    e.preventDefault();
    if (!selectedTicket || csatDraft < 1) return;
    onUpdateTicket(selectedTicket.id, {
      csatRating: csatDraft,
      csatFeedback: csatFeedbackDraft.trim(),
      updatedAt: new Date().toISOString(),
    });
  }

  const canRateSelected =
    selectedTicket && (selectedTicket.status === 'Resolved' || selectedTicket.status === 'Closed');

  return (
    <div className="space-y-6">
      {/* KPI Mini Status Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Open', value: counts.Open, tone: 'border-cerulean-200 bg-cerulean-50 text-cerulean-800' },
          { label: 'In Progress', value: counts['In Progress'], tone: 'border-amber-200 bg-amber-50 text-amber-800' },
          { label: 'Resolved', value: counts.Resolved, tone: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
          { label: 'Closed', value: counts.Closed, tone: 'border-slate-200 bg-white text-slate-700' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setStatusFilter(statusFilter === item.label ? 'all' : item.label)}
            className={`text-left p-4 rounded-2xl border transition-all hover:shadow-sm ${item.tone} ${
              statusFilter === item.label ? 'ring-2 ring-royal-700 ring-offset-1' : ''
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-wider opacity-85 block">{item.label}</span>
            <span className="text-2xl font-black font-mono mt-1 block">{item.value}</span>
          </button>
        ))}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-royal-100 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === 'all'
                  ? 'bg-royal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-royal-50 hover:text-royal-700'
              }`}
            >
              Semua ({tickets.length})
            </button>
            {TICKET_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === st
                    ? 'bg-royal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-royal-50 hover:text-royal-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 text-white font-bold text-xs shadow-sm transition-colors shrink-0"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Tiket Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          <div className="relative md:col-span-8">
            <label htmlFor="ticket-search" className="sr-only">
              Cari tiket
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="ticket-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor tiket (#TKT-...), nama pelanggan, subjek, atau kategori..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500 focus:border-cerulean-500"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <label htmlFor="ticket-priority-filter" className="text-xs font-bold text-slate-600 whitespace-nowrap">
              Prioritas:
            </label>
            <select
              id="ticket-priority-filter"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="flex-1 min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
            >
              <option value="all">Semua Prioritas</option>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-3xl border border-royal-100 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-royal-100 bg-gradient-to-r from-royal-50 to-cerulean-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-royal-800 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-cerulean-600" aria-hidden="true" />
              <span>Daftar Tiket Keluhan &amp; Bantuan</span>
            </h2>
            <p className="text-xs text-royal-700/80 mt-0.5">
              Klik <strong>Detail</strong> untuk melihat alur status, riwayat balasan CS, dan penilaian CSAT.
            </p>
          </div>
          <span className="text-xs font-bold text-royal-700 bg-white px-3 py-1.5 rounded-xl border border-royal-200 self-start sm:self-auto">
            {filteredTickets.length} Tiket
          </span>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-bold text-slate-900">Tidak ada tiket yang cocok dengan filter.</p>
            <p className="text-xs text-slate-600">Coba ubah kata kunci pencarian atau reset filter status/prioritas.</p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setPriorityFilter('all');
                setSearch('');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold"
            >
              Reset Filter Tiket
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[11px] font-extrabold text-royal-800 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">No. Tiket &amp; Waktu</th>
                  <th className="px-5 py-3.5">Pelanggan</th>
                  <th className="px-5 py-3.5">Subjek &amp; Kategori</th>
                  <th className="px-5 py-3.5">Prioritas</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">CSAT</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTickets.map((t) => {
                  const replyCount = replies.filter((r) => r.ticketId === t.id && r.senderRole !== 'system').length;
                  return (
                    <tr key={t.id} className="hover:bg-royal-50/40 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-mono font-black text-royal-700 block">{t.id}</span>
                        <span className="text-[11px] text-slate-500 block mt-0.5">{formatDateTimeId(t.createdAt)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-extrabold text-slate-900 block">{t.customerName}</span>
                        <span className="text-[11px] text-slate-500 font-mono block">
                          {t.bookingCode || 'Non-booking'}
                        </span>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <span className="font-bold text-slate-900 block line-clamp-1">{t.subject}</span>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded bg-royal-50 text-royal-700 border border-royal-100 text-[10px] font-bold">
                            {t.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                            <MessageSquare className="w-3 h-3" aria-hidden="true" />
                            {replyCount}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <TicketStatusBadge status={t.status} />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <StarRatingDisplay value={t.csatRating} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-bold text-xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah Tiket */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-create-ticket-title"
            className="bg-white rounded-3xl border border-royal-200 shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto animate-fade-in"
          >
            <div className="p-5 sm:p-6 bg-royal-700 text-white flex items-center justify-between gap-3 rounded-t-3xl">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-cerulean-200 block">
                  CRM Helpdesk — Nusantara Travel &amp; Rent Car
                </span>
                <h3 id="modal-create-ticket-title" className="text-lg font-black mt-0.5">
                  Tambah Tiket Keluhan / Bantuan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Tutup form tiket"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCreate} className="p-5 sm:p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tkt-number" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nomor Tiket (Otomatis)
                  </label>
                  <input
                    id="tkt-number"
                    type="text"
                    value={nextTicketId}
                    readOnly
                    className="w-full px-3.5 py-2.5 bg-royal-50 border border-royal-200 rounded-xl text-xs font-mono font-black text-royal-800"
                  />
                </div>

                <div>
                  <label htmlFor="tkt-agent" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Ditugaskan ke CS
                  </label>
                  <select
                    id="tkt-agent"
                    value={formAssigned}
                    onChange={(e) => setFormAssigned(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    {CS_AGENTS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="tkt-customer" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Pelanggan (Database CRM) *
                </label>
                <select
                  id="tkt-customer"
                  value={formCustomerId}
                  onChange={(e) => {
                    setFormCustomerId(e.target.value);
                    setFormBookingCode('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                >
                  <option value="">-- Pilih Pelanggan --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              {customerRelatedBookings.length > 0 && (
                <div>
                  <label htmlFor="tkt-booking" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tautkan Kode Booking (Opsional)
                  </label>
                  <select
                    id="tkt-booking"
                    value={formBookingCode}
                    onChange={(e) => setFormBookingCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    <option value="">-- Tanpa Kode Booking --</option>
                    {customerRelatedBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} — {b.serviceName} ({b.status})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tkt-category" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kategori *
                  </label>
                  <select
                    id="tkt-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    {TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tkt-priority" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Prioritas *
                  </label>
                  <select
                    id="tkt-priority"
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                  >
                    {TICKET_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="tkt-subject" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Subjek Masalah *
                </label>
                <input
                  id="tkt-subject"
                  type="text"
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  placeholder="Contoh: AC baris belakang kurang dingin / Reschedule jadwal sore"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                />
              </div>

              <div>
                <label htmlFor="tkt-desc" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Deskripsi Masalah *
                </label>
                <textarea
                  id="tkt-desc"
                  rows={4}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Jelaskan kronologi keluhan, waktu kejadian, atau permintaan bantuan pelanggan..."
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-bold text-xs inline-flex items-center gap-2 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Simpan Tiket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail Tiket */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-detail-ticket-title"
            className="bg-white rounded-3xl border border-royal-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-fade-in"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-royal-700 to-royal-800 text-white flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-lg bg-cerulean-500 text-white">
                    {selectedTicket.id}
                  </span>
                  <span className="text-[11px] font-semibold text-cerulean-100">
                    {selectedTicket.category}
                  </span>
                  {selectedTicket.bookingCode && (
                    <span className="text-[11px] font-mono bg-white/15 px-2 py-0.5 rounded">
                      Booking: {selectedTicket.bookingCode}
                    </span>
                  )}
                </div>
                <h3 id="modal-detail-ticket-title" className="text-lg font-black leading-snug">
                  {selectedTicket.subject}
                </h3>
                <p className="text-xs text-royal-100 mt-1">
                  Pelanggan: <strong className="text-white">{selectedTicket.customerName}</strong> • Dibuat{' '}
                  {formatDateTimeId(selectedTicket.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                aria-label="Tutup detail tiket"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {/* Status Flow Stepper */}
              <div className="p-4 rounded-2xl bg-royal-50/70 border border-royal-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-royal-800 uppercase tracking-wider">
                    Alur Status Tiket
                  </span>
                  {selectedTicket.resolvedAt && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Selesai: {formatDateTimeId(selectedTicket.resolvedAt)}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STATUS_FLOW.map((st, idx) => {
                    const currentIdx = STATUS_FLOW.indexOf(selectedTicket.status);
                    const isCurrent = st === selectedTicket.status;
                    const isPast = idx < currentIdx;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(st)}
                        className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                          isCurrent
                            ? 'bg-royal-700 text-white border-royal-700 shadow-sm'
                            : isPast
                            ? 'bg-cerulean-50 text-cerulean-800 border-cerulean-200 hover:bg-cerulean-100'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-royal-300 hover:text-royal-700'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80">{idx + 1}.</span>
                        <span>{st}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Metadata Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-royal-100">
                  <div className="flex items-center gap-2">
                    <label htmlFor="detail-priority" className="text-xs font-bold text-slate-600 whitespace-nowrap">
                      Prioritas:
                    </label>
                    <select
                      id="detail-priority"
                      value={selectedTicket.priority}
                      onChange={(e) => handlePriorityChange(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                    >
                      {TICKET_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="detail-agent" className="text-xs font-bold text-slate-600 whitespace-nowrap inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-royal-700" aria-hidden="true" />
                      PIC:
                    </label>
                    <select
                      id="detail-agent"
                      value={selectedTicket.assignedTo || CS_AGENTS[0]}
                      onChange={(e) => handleAgentChange(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                    >
                      {CS_AGENTS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Deskripsi Awal */}
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                  Deskripsi Masalah
                </span>
                <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-4 leading-relaxed">
                  {selectedTicket.description}
                </p>
              </div>

              {/* CSAT Rating (Resolved / Closed) */}
              {canRateSelected && (
                <form
                  onSubmit={handleSaveCsat}
                  className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/80 to-cerulean-50/60 border border-amber-200 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider block">
                        Rating Kepuasan Pelanggan (CSAT)
                      </span>
                      <span className="text-[11px] text-slate-600">
                        Tersedia karena tiket berstatus <strong>{selectedTicket.status}</strong>.
                      </span>
                    </div>
                    {selectedTicket.csatRating && <StarRatingDisplay value={selectedTicket.csatRating} size="md" />}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverStar || csatDraft);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverStar(star)}
                          onMouseLeave={() => setHoverStar(0)}
                          onClick={() => setCsatDraft(star)}
                          aria-label={`Beri rating ${star} bintang`}
                          className="p-1.5 rounded-lg hover:bg-white transition-colors"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      );
                    })}
                    {csatDraft > 0 && (
                      <span className="ml-2 text-xs font-bold text-slate-700">{csatDraft} / 5 Bintang</span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={csatFeedbackDraft}
                      onChange={(e) => setCsatFeedbackDraft(e.target.value)}
                      placeholder="Ulasan singkat kepuasan pelanggan (opsional)..."
                      className="flex-1 px-3.5 py-2 bg-white border border-amber-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                    />
                    <button
                      type="submit"
                      disabled={csatDraft < 1}
                      className="min-h-[38px] px-4 py-2 rounded-xl bg-royal-700 hover:bg-royal-800 disabled:bg-slate-300 text-white text-xs font-bold transition-colors shrink-0"
                    >
                      Simpan Rating
                    </button>
                  </div>
                </form>
              )}

              {/* Riwayat Balasan / Catatan CS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-royal-800 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-cerulean-600" aria-hidden="true" />
                    Riwayat Balasan / Catatan CS ({selectedReplies.length})
                  </span>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {selectedReplies.length === 0 ? (
                    <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-300 text-center">
                      Belum ada riwayat komunikasi atau catatan CS pada tiket ini.
                    </p>
                  ) : (
                    selectedReplies.map((r) => {
                      if (r.senderRole === 'system') {
                        return (
                          <div
                            key={r.id}
                            className="flex items-center justify-center gap-2 text-[11px] text-slate-500 py-1"
                          >
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            <span>{r.message}</span>
                            <span className="opacity-75">• {formatDateTimeId(r.createdAt)}</span>
                          </div>
                        );
                      }
                      const isAgent = r.senderRole === 'agent';
                      return (
                        <div
                          key={r.id}
                          className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                            r.isInternal
                              ? 'bg-amber-50 border-amber-200'
                              : isAgent
                              ? 'bg-royal-50 border-royal-200 ml-4'
                              : 'bg-white border-slate-200 mr-4'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                              {r.senderName}
                              {r.isInternal ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                                  Catatan Internal
                                </span>
                              ) : isAgent ? (
                                <span className="px-2 py-0.5 rounded bg-cerulean-100 text-cerulean-800 text-[10px] font-bold">
                                  Tim CS
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                  Pelanggan
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-500">{formatDateTimeId(r.createdAt)}</span>
                          </div>
                          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{r.message}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Form Tambah Balasan */}
                <form onSubmit={handleSendReply} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {[
                        { key: 'agent', label: 'Balasan CS' },
                        { key: 'customer', label: 'Pesan Pelanggan' },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setReplyRole(opt.key)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            replyRole === opt.key
                              ? 'bg-royal-700 text-white'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {replyRole === 'agent' && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={replyInternal}
                          onChange={(e) => setReplyInternal(e.target.checked)}
                          className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span>Tandai sebagai catatan internal</span>
                      </label>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        replyRole === 'customer'
                          ? 'Catat pesan lanjutan dari pelanggan...'
                          : replyInternal
                          ? 'Tulis catatan internal untuk tim CS/operasional...'
                          : 'Tulis balasan atau solusi yang diberikan kepada pelanggan...'
                      }
                      className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-cerulean-500"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-cerulean-500 hover:bg-cerulean-600 disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors self-end shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kirim</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Hapus tiket ${selectedTicket.id} beserta seluruh riwayat balasannya?`)) {
                    onDeleteTicket(selectedTicket.id);
                    setSelectedTicketId(null);
                  }
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus Tiket</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="min-h-[38px] px-5 py-1.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
