'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Car,
  ArrowLeft,
  RotateCcw,
  LogOut,
  Wallet,
  CalendarClock,
  CarFront,
  ArrowRight,
  Search,
  PlusCircle,
  SlidersHorizontal,
  Image as ImageIcon,
  Upload,
  Save,
  Pencil,
  Trash2,
  Users,
  Headset,
  BarChart3,
} from 'lucide-react';
import {
  ADMIN_BOOKINGS_KEY,
  ADMIN_SESSION_KEY,
  DEFAULT_ADMIN_BOOKINGS,
  DEFAULT_FLEET,
  FLEET_KEY,
  formatRupiah,
  getAdminBookings,
  getFleet,
  saveAdminBookings,
  saveFleet,
} from '@/lib/storage';
import {
  CUSTOMERS_KEY,
  TICKETS_KEY,
  TICKET_REPLIES_KEY,
  getCustomers,
  getNextCustomerId,
  getNextTicketId,
  getTicketReplies,
  getTickets,
  resetCrmData,
  saveCustomers,
  saveTicketReplies,
  saveTickets,
} from '@/lib/crmStorage';
import HelpdeskTicketsTab from '@/components/crm/HelpdeskTicketsTab';
import CustomersTab from '@/components/crm/CustomersTab';
import ServiceAnalyticsTab from '@/components/crm/ServiceAnalyticsTab';

const PRESET_IMAGES = [
  { value: '/images/armada/avanza.jpg', label: 'Toyota Avanza (MPV)' },
  { value: '/images/armada/innova.jpg', label: 'Toyota Innova Reborn (Premium MPV)' },
  { value: '/images/armada/hiace.jpg', label: 'Toyota HiAce Commuter (Minibus)' },
  { value: '/images/armada/calya.jpg', label: 'Toyota Calya (MPV Ekonomis)' },
  { value: '/images/armada/brio.jpg', label: 'Honda Brio (City Car)' },
  { value: '/images/armada/agya.jpg', label: 'Toyota Agya (City Car)' },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [adminName, setAdminName] = useState('Admin Operasional');
  const [activeTab, setActiveTab] = useState('dashboard');

  const [fleetData, setFleetData] = useState([]);
  const [bookingsData, setBookingsData] = useState([]);
  const [customersData, setCustomersData] = useState([]);
  const [ticketsData, setTicketsData] = useState([]);
  const [repliesData, setRepliesData] = useState([]);
  const [deepLinkTicketId, setDeepLinkTicketId] = useState(null);
  const [deepLinkCustomerId, setDeepLinkCustomerId] = useState(null);
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [fleetFilter, setFleetFilter] = useState('all');
  const [toast, setToast] = useState(null);

  // Fleet Form State
  const [editId, setEditId] = useState('');
  const [fCategory, setFCategory] = useState('');
  const [fName, setFName] = useState('');
  const [fSubCategory, setFSubCategory] = useState('');
  const [fPrice, setFPrice] = useState('');
  const [fCapacity, setFCapacity] = useState('');
  const [fTransmission, setFTransmission] = useState('');
  const [fFacilities, setFFacilities] = useState('');
  const [fOrigin, setFOrigin] = useState('Jakarta (Pool Cikini)');
  const [fDestination, setFDestination] = useState('Cirebon (Pool Stasiun / Kota)');
  const [fDepartureTime, setFDepartureTime] = useState('09:00');
  const [fArrivalTime, setFArrivalTime] = useState('12:15');
  const [fDuration, setFDuration] = useState('3j 15m');
  const [fAvailableSeats, setFAvailableSeats] = useState('14');
  const [fTravelFacilities, setFTravelFacilities] = useState(
    'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali'
  );
  const [fPresetImg, setFPresetImg] = useState('/images/armada/avanza.jpg');
  const [fUploadedImg, setFUploadedImg] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY) || sessionStorage.getItem(ADMIN_SESSION_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || !parsed.loggedIn) {
        router.replace('/admin/login');
        return;
      }
      setAdminName(parsed.name || 'Admin Operasional');
      setAuthorized(true);
    } catch (_) {
      router.replace('/admin/login');
      return;
    }

    const syncAll = () => {
      setFleetData(getFleet());
      setBookingsData(getAdminBookings());
      setCustomersData(getCustomers());
      setTicketsData(getTickets());
      setRepliesData(getTicketReplies());
    };
    syncAll();

    const onStorage = (e) => {
      if (
        e.key === FLEET_KEY ||
        e.key === ADMIN_BOOKINGS_KEY ||
        e.key === CUSTOMERS_KEY ||
        e.key === TICKETS_KEY ||
        e.key === TICKET_REPLIES_KEY
      ) {
        syncAll();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [router]);

  function showToast(text, type = 'success') {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  }

  function handleLogout() {
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (_) {}
    router.push('/admin/login');
  }

  function handleResetDemo() {
    if (!window.confirm('Reset data armada, pesanan, dan CRM Helpdesk ke data bawaan?')) return;
    const f = JSON.parse(JSON.stringify(DEFAULT_FLEET));
    const b = JSON.parse(JSON.stringify(DEFAULT_ADMIN_BOOKINGS));
    saveFleet(f);
    saveAdminBookings(b);
    setFleetData(f);
    setBookingsData(b);
    const crm = resetCrmData();
    setCustomersData(crm.customers);
    setTicketsData(crm.tickets);
    setRepliesData(crm.replies);
    showToast('Data berhasil dikembalikan ke kondisi awal.', 'success');
  }

  function handleCreateTicket(payload) {
    const nowIso = new Date().toISOString();
    const newId = getNextTicketId(ticketsData);
    const newTicket = {
      id: newId,
      customerId: payload.customerId,
      customerName: payload.customerName,
      bookingCode: payload.bookingCode || '',
      category: payload.category,
      priority: payload.priority,
      status: 'Open',
      subject: payload.subject,
      description: payload.description,
      assignedTo: payload.assignedTo || 'CS Operasional',
      csatRating: null,
      csatFeedback: '',
      createdAt: nowIso,
      updatedAt: nowIso,
      resolvedAt: null,
    };
    const updatedTickets = [newTicket, ...ticketsData];
    saveTickets(updatedTickets);
    setTicketsData(updatedTickets);

    const sysReply = {
      id: `RPL-${Date.now()}`,
      ticketId: newId,
      senderRole: 'system',
      senderName: 'Sistem Helpdesk',
      message: `Tiket ${newId} dibuat oleh ${adminName || 'Admin'} dengan prioritas ${payload.priority}.`,
      isInternal: false,
      createdAt: nowIso,
    };
    const updatedReplies = [...repliesData, sysReply];
    saveTicketReplies(updatedReplies);
    setRepliesData(updatedReplies);

    showToast(`✓ Tiket ${newId} berhasil ditambahkan.`, 'success');
    return newTicket;
  }

  function handleUpdateTicket(ticketId, patch) {
    const updated = ticketsData.map((t) => (t.id === ticketId ? { ...t, ...patch } : t));
    saveTickets(updated);
    setTicketsData(updated);
    if (patch.csatRating) {
      showToast(`✓ Rating kepuasan (${patch.csatRating}/5) tersimpan untuk ${ticketId}.`, 'success');
    } else if (patch.status) {
      showToast(`✓ Status tiket ${ticketId} diubah ke ${patch.status}.`, 'success');
    }
  }

  function handleDeleteTicket(ticketId) {
    const updatedTickets = ticketsData.filter((t) => t.id !== ticketId);
    const updatedReplies = repliesData.filter((r) => r.ticketId !== ticketId);
    saveTickets(updatedTickets);
    saveTicketReplies(updatedReplies);
    setTicketsData(updatedTickets);
    setRepliesData(updatedReplies);
    showToast(`Tiket ${ticketId} berhasil dihapus.`, 'warning');
  }

  function handleAddReply({ ticketId, senderRole, senderName, message, isInternal }) {
    const nowIso = new Date().toISOString();
    const newReply = {
      id: `RPL-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      ticketId,
      senderRole,
      senderName,
      message,
      isInternal: Boolean(isInternal),
      createdAt: nowIso,
    };
    const updatedReplies = [...repliesData, newReply];
    saveTicketReplies(updatedReplies);
    setRepliesData(updatedReplies);

    const updatedTickets = ticketsData.map((t) => (t.id === ticketId ? { ...t, updatedAt: nowIso } : t));
    saveTickets(updatedTickets);
    setTicketsData(updatedTickets);
  }

  function handleSaveCustomer(payload) {
    if (payload.id) {
      const updated = customersData.map((c) => (c.id === payload.id ? { ...c, ...payload } : c));
      saveCustomers(updated);
      setCustomersData(updated);
      showToast(`✓ Profil pelanggan "${payload.name}" diperbarui.`, 'success');
    } else {
      const newCust = {
        id: getNextCustomerId(customersData),
        name: payload.name,
        phone: payload.phone,
        email: payload.email || '',
        segment: payload.segment || 'Regular',
        address: payload.address || '',
        notes: payload.notes || '',
        createdAt: new Date().toISOString(),
      };
      const updated = [newCust, ...customersData];
      saveCustomers(updated);
      setCustomersData(updated);
      showToast(`✓ Pelanggan baru "${payload.name}" ditambahkan (${newCust.id}).`, 'success');
    }
  }

  function handleOpenTicketDetail(ticketId) {
    setDeepLinkTicketId(ticketId);
    setActiveTab('helpdesk');
  }

  function handleCreateTicketForCustomer(customerId) {
    setDeepLinkCustomerId(customerId);
    setActiveTab('helpdesk');
  }

  function releaseFleetForBooking(booking) {
    let freed = false;
    const updated = fleetData.map((item) => {
      const matchId = booking.fleetId && item.id === booking.fleetId;
      const matchName = item.name.toLowerCase() === String(booking.serviceName || '').toLowerCase();
      if ((matchId || matchName) && item.status === 'Disewa') {
        freed = true;
        return { ...item, status: 'Tersedia' };
      }
      return item;
    });
    if (freed) {
      saveFleet(updated);
      setFleetData(updated);
    }
    return freed;
  }

  function handleOrderAction(id, action) {
    const target = bookingsData.find((b) => b.id === id);
    if (!target) return;

    const newStatus = action === 'complete' ? 'Selesai' : 'Dibatalkan';
    const updatedBookings = bookingsData.map((b) => (b.id === id ? { ...b, status: newStatus } : b));
    saveAdminBookings(updatedBookings);
    setBookingsData(updatedBookings);

    const freed = releaseFleetForBooking(target);
    if (action === 'complete') {
      showToast(
        freed
          ? `✓ Pesanan ${id} selesai! Unit "${target.serviceName}" kembali Tersedia.`
          : `✓ Pesanan ${id} telah ditandai Selesai.`,
        'success'
      );
    } else {
      showToast(
        freed
          ? `Pesanan ${id} dibatalkan & refund diproses. Unit "${target.serviceName}" kembali Tersedia.`
          : `Pesanan ${id} dibatalkan & refund diproses.`,
        'warning'
      );
    }
  }

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        setFUploadedImg(canvas.toDataURL('image/jpeg', 0.82));
        showToast('✓ Foto mobil siap disimpan.', 'success');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function resetFleetForm() {
    setEditId('');
    setFCategory('');
    setFName('');
    setFSubCategory('');
    setFPrice('');
    setFCapacity('');
    setFTransmission('');
    setFFacilities('');
    setFOrigin('Jakarta (Pool Cikini)');
    setFDestination('Cirebon (Pool Stasiun / Kota)');
    setFDepartureTime('09:00');
    setFArrivalTime('12:15');
    setFDuration('3j 15m');
    setFAvailableSeats('14');
    setFTravelFacilities(
      'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali'
    );
    setFPresetImg('/images/armada/avanza.jpg');
    setFUploadedImg('');
  }

  function startEditFleet(item) {
    setEditId(item.id);
    setFCategory(item.category || 'Rental Mobil');
    setFName(item.name);
    setFSubCategory(item.subCategory || (item.category === 'Paket Travel' ? 'Shuttle Executive' : 'Armada Rental'));
    setFPrice(String(item.price));
    setFCapacity(item.capacity || '7 Penumpang');
    setFTransmission(item.transmission || 'Manual / Automatic');
    setFFacilities(item.facilities || item.spec || '');
    setFOrigin(item.origin || 'Jakarta (Pool Cikini)');
    setFDestination(item.destination || 'Cirebon (Pool Stasiun / Kota)');
    setFDepartureTime(item.departureTime || '09:00');
    setFArrivalTime(item.arrivalTime || '12:15');
    setFDuration(item.duration || '3j 15m');
    setFAvailableSeats(String(item.availableSeats !== undefined ? item.availableSeats : 14));
    setFTravelFacilities(
      item.facilities ||
        'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali'
    );
    if (String(item.image || '').startsWith('data:image/')) {
      setFUploadedImg(item.image);
    } else {
      setFUploadedImg('');
      setFPresetImg(item.image || '/images/armada/avanza.jpg');
    }
  }

  function handleFleetSubmit(e) {
    e.preventDefault();
    const priceNum = parseInt(fPrice, 10) || 0;
    if (!fCategory || !fName.trim() || priceNum <= 0) return;

    const isRental = fCategory === 'Rental Mobil';
    const cleanSubCategory = isRental ? fSubCategory.trim() || 'Armada Rental' : 'Shuttle Executive';
    const cleanOrigin = fOrigin.trim() || 'Jakarta (Pool Cikini)';
    const cleanDest = fDestination.trim() || 'Cirebon (Pool Stasiun / Kota)';
    const cleanDep = fDepartureTime.trim() || '09:00';
    const cleanArr = fArrivalTime.trim() || '12:15';
    const cleanDur = fDuration.trim() || '3j 15m';
    const seatsNum = Math.max(1, Math.min(14, parseInt(fAvailableSeats, 10) || 14));

    const capacity = isRental ? fCapacity.trim() || '7 Penumpang' : '14 Kursi';
    const transmission = isRental ? fTransmission.trim() || 'Manual / Automatic' : 'Full Tol Cipali';
    const facilities = isRental
      ? fFacilities.trim() || 'Full AC, Kabin Bersih & Terawat'
      : fTravelFacilities.trim() ||
        'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Full Tol Cipali';
    const spec = isRental
      ? `${capacity} • ${transmission}`
      : `${cleanOrigin} - ${cleanDest} • ${cleanDep} - ${cleanArr} WIB`;
    const image = !isRental ? '/images/armada/hiace.jpg' : fUploadedImg || fPresetImg;

    if (editId) {
      const updated = fleetData.map((x) =>
        x.id === editId
          ? {
              ...x,
              name: fName.trim(),
              category: fCategory,
              subCategory: cleanSubCategory,
              origin: isRental ? '' : cleanOrigin,
              destination: isRental ? '' : cleanDest,
              departureTime: isRental ? '' : cleanDep,
              arrivalTime: isRental ? '' : cleanArr,
              duration: isRental ? '' : cleanDur,
              availableSeats: isRental ? 0 : seatsNum,
              price: priceNum,
              unitLabel: isRental ? '/hari' : '/kursi',
              capacity,
              transmission,
              facilities,
              spec,
              image,
            }
          : x
      );
      saveFleet(updated);
      setFleetData(updated);
      showToast(
        isRental
          ? `"${fName.trim()}" diperbarui & langsung tampil di katalog Rental Mobil.`
          : `"${fName.trim()}" diperbarui & langsung tampil di menu Tiket Travel.`,
        'success'
      );
      resetFleetForm();
      return;
    }

    const newItem = {
      id: `${isRental ? 'FL' : 'TR'}-${Date.now().toString().slice(-4)}`,
      slug: fName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: fName.trim(),
      category: fCategory,
      subCategory: cleanSubCategory,
      origin: isRental ? '' : cleanOrigin,
      destination: isRental ? '' : cleanDest,
      departureTime: isRental ? '' : cleanDep,
      arrivalTime: isRental ? '' : cleanArr,
      duration: isRental ? '' : cleanDur,
      availableSeats: isRental ? 0 : seatsNum,
      price: priceNum,
      unitLabel: isRental ? '/hari' : '/kursi',
      capacity,
      transmission,
      facilities,
      spec,
      image,
      status: 'Tersedia',
    };

    const updated = [newItem, ...fleetData];
    saveFleet(updated);
    setFleetData(updated);
    showToast(
      isRental
        ? `"${fName.trim()}" ditambahkan & langsung tampil di katalog Rental Mobil.`
        : `"${fName.trim()}" ditambahkan & langsung tampil di menu Tiket Travel.`,
      'success'
    );
    resetFleetForm();
  }

  function toggleFleetStatus(id) {
    const updated = fleetData.map((x) =>
      x.id === id ? { ...x, status: x.status === 'Tersedia' ? 'Disewa' : 'Tersedia' } : x
    );
    saveFleet(updated);
    setFleetData(updated);
  }

  function deleteFleet(item) {
    if (!window.confirm(`Hapus "${item.name}" dari daftar armada/paket?`)) return;
    const updated = fleetData.filter((x) => x.id !== item.id);
    saveFleet(updated);
    setFleetData(updated);
    showToast(`Unit "${item.name}" berhasil dihapus.`, 'warning');
  }

  const confirmedRevenue = useMemo(
    () =>
      bookingsData
        .filter((b) => b.status === 'Dikonfirmasi' || b.status === 'Selesai')
        .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0),
    [bookingsData]
  );
  const activeOrdersCount = useMemo(
    () => bookingsData.filter((b) => b.status === 'Dikonfirmasi').length,
    [bookingsData]
  );
  const availableFleetCount = useMemo(
    () => fleetData.filter((f) => f.status === 'Tersedia').length,
    [fleetData]
  );
  const activeTicketsCount = useMemo(
    () => ticketsData.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
    [ticketsData]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return bookingsData.filter((b) => {
      const matchSt = orderFilter === 'all' || b.status === orderFilter;
      const matchQ =
        !q ||
        String(b.id).toLowerCase().includes(q) ||
        String(b.customerName).toLowerCase().includes(q) ||
        String(b.serviceName).toLowerCase().includes(q) ||
        String(b.customerPhone).toLowerCase().includes(q);
      return matchSt && matchQ;
    });
  }, [bookingsData, orderFilter, orderSearch]);

  const filteredFleet = useMemo(
    () => fleetData.filter((f) => fleetFilter === 'all' || f.category === fleetFilter),
    [fleetData, fleetFilter]
  );

  if (!authorized) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Memeriksa sesi admin...</div>;
  }

  const statusBadge = (st) => {
    if (st === 'Dikonfirmasi') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          Dikonfirmasi
        </span>
      );
    }
    if (st === 'Selesai') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Selesai
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        Dibatalkan &amp; Refund
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between shrink-0 lg:sticky lg:top-0 lg:h-screen z-30">
        <div>
          <div className="p-6 border-b border-slate-200 flex items-center justify-between lg:justify-start gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 flex items-center justify-center shrink-0">
                <img
                  src="/images/logo.png"
                  alt="Logo Nusantara Travel & Rent Car"
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="text-base font-black text-[#102858] tracking-tight block leading-tight">
                  NUSANTARA
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-600 uppercase tracking-wider mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true" />
                  Admin Panel
                </span>
              </div>
            </div>
            <Link
              href="/"
              className="lg:hidden min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customer</span>
            </Link>
          </div>

          <nav aria-label="Menu Admin" className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible">
            <span className="hidden lg:block px-3 pt-1 pb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
              Menu Utama
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'dashboard'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'text-slate-700 hover:bg-slate-100 border-transparent'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dashboard Ringkas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'orders'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'text-slate-700 hover:bg-slate-100 border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Data Pesanan</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-800">
                {activeOrdersCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('fleet')}
              className={`min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'fleet'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'text-slate-700 hover:bg-slate-100 border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kelola Armada &amp; Travel</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-slate-100 text-slate-700">
                {fleetData.length}
              </span>
            </button>

            <span className="hidden lg:block px-3 pt-4 pb-2 text-xs font-bold text-royal-700 uppercase tracking-wider">
              CRM &amp; Helpdesk
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('customers')}
              className={`min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'customers'
                  ? 'bg-royal-50 text-royal-700 border-royal-200'
                  : 'text-slate-700 hover:bg-royal-50/50 border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Data Pelanggan</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-royal-100 text-royal-800">
                {customersData.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('helpdesk')}
              className={`min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'helpdesk'
                  ? 'bg-royal-50 text-royal-700 border-royal-200'
                  : 'text-slate-700 hover:bg-royal-50/50 border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <Headset className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Helpdesk / Tiket</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-cerulean-100 text-cerulean-800">
                {activeTicketsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap text-left w-auto lg:w-full border ${
                activeTab === 'analytics'
                  ? 'bg-royal-50 text-royal-700 border-royal-200'
                  : 'text-slate-700 hover:bg-royal-50/50 border-transparent'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Analisis Layanan</span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-200 space-y-2 bg-slate-50">
          <Link
            href="/"
            className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Customer</span>
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs border border-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Data</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {activeTab === 'dashboard'
                  ? 'Dashboard Ringkas'
                  : activeTab === 'orders'
                  ? 'Data Pesanan (Operasional & Handover)'
                  : activeTab === 'fleet'
                  ? 'Kelola Armada & Paket Travel'
                  : activeTab === 'customers'
                  ? 'Database Pelanggan (CRM)'
                  : activeTab === 'helpdesk'
                  ? 'Helpdesk / Manajemen Tiket'
                  : 'Analisis Layanan & CSAT'}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                {activeTab === 'dashboard'
                  ? 'Ringkasan performa pendapatan, pesanan aktif, dan ketersediaan armada Nusantara Travel & Rent Car.'
                  : activeTab === 'orders'
                  ? 'Pantau pesanan masuk, pembayaran otomatis VA/QRIS, dan aksi penyelesaian sewa.'
                  : activeTab === 'fleet'
                  ? 'Tambah, ubah detail/harga/foto, ubah status ketersediaan, atau hapus unit.'
                  : activeTab === 'customers'
                  ? 'Profil pelanggan terintegrasi dengan riwayat pesanan dan riwayat tiket keluhan.'
                  : activeTab === 'helpdesk'
                  ? 'Catat, lacak, tanggapi keluhan pelanggan, dan kelola rating kepuasan (CSAT).'
                  : 'Statistik tiket masuk, penyelesaian, kategori keluhan, CSAT, dan rata-rata waktu respons.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="hidden sm:inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Customer</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 font-bold text-xs border border-rose-200"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 font-black text-xs flex items-center justify-center">
                  AD
                </div>
                <div className="hidden sm:block">
                  <span className="text-xs font-extrabold text-slate-900 block leading-tight">{adminName}</span>
                  <span className="text-xs text-emerald-700 font-bold block">Online</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {toast && (
          <div
            className={`fixed bottom-6 right-6 z-50 max-w-sm px-5 py-3.5 rounded-2xl shadow-xl border text-xs font-bold animate-fade-in ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="p-4 sm:p-8 space-y-8 flex-1">
          {/* TAB 1: DASHBOARD RINGKAS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                      Pendapatan Terkonfirmasi
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                      <Wallet className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">
                      {formatRupiah(confirmedRevenue)}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 mt-1 block">
                      Dari pesanan Dikonfirmasi &amp; Selesai
                    </span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                      Total Pesanan Aktif
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
                      <CalendarClock className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">
                      {activeOrdersCount}
                    </span>
                    <span className="text-[11px] font-semibold text-sky-600 mt-1 block">
                      Menunggu handover / sedang berjalan
                    </span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                      Unit &amp; Paket Tersedia
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                      <CarFront className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">
                      {availableFleetCount} / {fleetData.length}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-600 mt-1 block">
                      Siap dipesan customer sekarang
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Riwayat Pesanan Terbaru</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Transaksi terbaru dari layanan Rental Mobil &amp; Tiket Travel
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs border border-sky-200 self-start"
                  >
                    <span>Kelola Semua Pesanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3.5">Kode &amp; Pelanggan</th>
                        <th className="px-6 py-3.5">Unit / Paket Travel</th>
                        <th className="px-6 py-3.5">Jadwal</th>
                        <th className="px-6 py-3.5">Pembayaran</th>
                        <th className="px-6 py-3.5">Total Biaya</th>
                        <th className="px-6 py-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {bookingsData.slice(0, 5).map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/80">
                          <td className="px-6 py-4">
                            <span className="font-mono font-black text-sky-700 block">{b.id}</span>
                            <span className="font-bold text-slate-900 block mt-0.5">{b.customerName}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900 block">{b.serviceName}</span>
                            <span className="text-xs font-semibold text-slate-600">{b.category}</span>
                          </td>
                          <td className="px-6 py-4 text-slate-700 max-w-xs">{b.schedule}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs">
                              {b.paymentMethod}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono font-extrabold text-slate-900">
                            {formatRupiah(b.totalPrice)}
                          </td>
                          <td className="px-6 py-4 text-right">{statusBadge(b.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DATA PESANAN */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'all', label: 'Semua' },
                    { key: 'Dikonfirmasi', label: 'Dikonfirmasi' },
                    { key: 'Selesai', label: 'Selesai' },
                    { key: 'Dibatalkan', label: 'Dibatalkan & Refund' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setOrderFilter(f.key)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                        orderFilter === f.key
                          ? 'bg-[#102858] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <label htmlFor="admin-order-search" className="sr-only">
                    Cari pesanan
                  </label>
                  <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="admin-order-search"
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Cari kode, nama, atau unit..."
                    className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                  />
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Data Pesanan (Operasional &amp; Handover)</h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Menyelesaikan atau membatalkan pesanan otomatis mengembalikan status unit ke{' '}
                      <strong>Tersedia</strong>.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200 shrink-0">
                    {filteredOrders.length} Pesanan
                  </span>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-slate-900">Tidak ada pesanan yang cocok dengan filter.</p>
                    <p className="text-xs text-slate-600">Ubah kata kunci pencarian atau tampilkan semua status pesanan.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderFilter('all');
                        setOrderSearch('');
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white text-xs font-bold transition-colors"
                    >
                      Reset Filter Pesanan
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-5 py-3.5">Pelanggan &amp; Kode</th>
                          <th className="px-5 py-3.5">Unit / Paket Travel</th>
                          <th className="px-5 py-3.5">Jadwal</th>
                          <th className="px-5 py-3.5">Total &amp; Pembayaran</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi Admin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredOrders.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-4">
                              <span className="font-mono font-black text-sky-700 block">{b.id}</span>
                              <span className="font-extrabold text-slate-900 block mt-0.5">{b.customerName}</span>
                              <span className="text-xs text-slate-600 block">{b.customerPhone}</span>
                            </td>
                            <td className="px-5 py-4">
                              <span className="font-bold text-slate-900 block">{b.serviceName}</span>
                              <span
                                className={`inline-block mt-1 px-2 py-0.5 rounded-md text-xs font-bold border ${
                                  b.category === 'Rental Mobil'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-sky-50 text-sky-700 border-sky-200'
                                }`}
                              >
                                {b.category}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-slate-700 max-w-[210px] leading-relaxed">{b.schedule}</td>
                            <td className="px-5 py-4">
                              <span className="font-mono font-black text-slate-900 block">
                                {formatRupiah(b.totalPrice)}
                              </span>
                              <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                                {b.paymentMethod}
                              </span>
                            </td>
                            <td className="px-5 py-4">{statusBadge(b.status)}</td>
                            <td className="px-5 py-4 text-right">
                              {b.status === 'Dikonfirmasi' ? (
                                <div className="flex flex-wrap justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOrderAction(b.id, 'complete')}
                                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors"
                                  >
                                    Selesaikan Sewa
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOrderAction(b.id, 'cancel')}
                                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-colors"
                                  >
                                    Batalkan &amp; Refund
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs font-semibold text-slate-600 italic">Tidak ada aksi</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: KELOLA ARMADA & PAKET TRAVEL (CRUD) */}
          {activeTab === 'fleet' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {/* Form Tambah / Edit */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">
                      {editId ? 'Edit Armada / Paket' : 'Tambah Armada / Paket'}
                    </h2>
                    <p className="text-[11px] text-slate-500">Perubahan langsung tampil di halaman Customer</p>
                  </div>
                </div>

                <form onSubmit={handleFleetSubmit} className="space-y-4">
                  {/* Langkah 1: Pilih Kategori di Paling Atas */}
                  <div>
                    <label htmlFor="fleet-cat" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Kategori Layanan *
                    </label>
                    <select
                      id="fleet-cat"
                      value={fCategory}
                      onChange={(e) => setFCategory(e.target.value)}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                      required
                    >
                      <option value="">-- Pilih Kategori Terlebih Dahulu --</option>
                      <option value="Rental Mobil">Rental Mobil</option>
                      <option value="Paket Travel">Paket Travel</option>
                    </select>
                  </div>

                  {!fCategory ? (
                    <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1.5">
                      <p className="text-xs font-bold text-slate-800">Pilih Kategori Terlebih Dahulu</p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Pilih <strong>Rental Mobil</strong> untuk mengelola katalog sewa mobil, atau pilih{' '}
                        <strong>Paket Travel</strong> untuk mengelola rute &amp; jadwal di menu Tiket Travel.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label htmlFor="fleet-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          {fCategory === 'Rental Mobil' ? 'Nama Unit Mobil *' : 'Nama Layanan / Shuttle *'}
                        </label>
                        <input
                          id="fleet-name"
                          type="text"
                          value={fName}
                          onChange={(e) => setFName(e.target.value)}
                          placeholder={
                            fCategory === 'Rental Mobil'
                              ? 'Contoh: Toyota All New Avanza'
                              : 'Contoh: Nusantara Executive Shuttle (Pagi)'
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="fleet-price" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          {fCategory === 'Rental Mobil' ? 'Tarif Sewa per Hari (Rp) *' : 'Harga Tiket per Kursi (Rp) *'}
                        </label>
                        <input
                          id="fleet-price"
                          type="number"
                          min="10000"
                          step="5000"
                          value={fPrice}
                          onChange={(e) => setFPrice(e.target.value)}
                          placeholder={fCategory === 'Rental Mobil' ? '450000' : '135000'}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                          required
                        />
                      </div>

                      {fCategory === 'Rental Mobil' ? (
                        <>
                          {/* Spesifikasi Rental Mobil (Selaras dengan Katalog Rental Mobil) */}
                          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                                Spesifikasi Katalog Rental Mobil
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="fleet-subcat" className="block text-xs font-bold text-slate-700">
                                Tipe / Label Mobil
                              </label>
                              <input
                                id="fleet-subcat"
                                type="text"
                                value={fSubCategory}
                                onChange={(e) => setFSubCategory(e.target.value)}
                                placeholder="Contoh: MPV Keluarga Favorit"
                                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              />
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {['MPV Keluarga Favorit', 'Premium MPV Keluarga', 'City Car Lincah', 'Minibus Rombongan'].map(
                                  (v) => (
                                    <button
                                      key={v}
                                      type="button"
                                      onClick={() => setFSubCategory(v)}
                                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-xs font-bold"
                                    >
                                      {v}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="fleet-cap" className="block text-xs font-bold text-slate-700">Kapasitas Kursi</label>
                              <input
                                id="fleet-cap"
                                type="text"
                                value={fCapacity}
                                onChange={(e) => setFCapacity(e.target.value)}
                                placeholder="Contoh: 7 Penumpang"
                                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              />
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {['5 Penumpang', '7 Penumpang', '14 Penumpang'].map((v) => (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() => setFCapacity(v)}
                                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-xs font-bold"
                                  >
                                    {v}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="fleet-trans" className="block text-xs font-bold text-slate-700">Transmisi &amp; Bahan Bakar</label>
                              <input
                                id="fleet-trans"
                                type="text"
                                value={fTransmission}
                                onChange={(e) => setFTransmission(e.target.value)}
                                placeholder="Contoh: Manual / Automatic"
                                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              />
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {['Manual / Automatic', 'Manual / Diesel', 'CVT Automatic / Manual'].map((v) => (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() => setFTransmission(v)}
                                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-xs font-bold"
                                  >
                                    {v}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="fleet-fac" className="block text-xs font-bold text-slate-700">Fasilitas</label>
                              <input
                                id="fleet-fac"
                                type="text"
                                value={fFacilities}
                                onChange={(e) => setFFacilities(e.target.value)}
                                placeholder="Contoh: AC Double Blower, Audio Bluetooth, Irit BBM"
                                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              />
                            </div>
                          </div>

                          {/* Upload Foto Mobil */}
                          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                              <div className="flex items-center gap-2">
                                <ImageIcon className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                                  Foto Armada Mobil
                                </span>
                              </div>
                              {fUploadedImg && (
                                <button
                                  type="button"
                                  onClick={() => setFUploadedImg('')}
                                  className="text-xs font-bold text-rose-700 hover:underline"
                                >
                                  Hapus Upload
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-3.5">
                              <div className="w-28 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1.5 overflow-hidden relative shrink-0">
                                <img
                                  src={fUploadedImg || fPresetImg}
                                  alt="Preview Foto Mobil"
                                  width={112}
                                  height={80}
                                  className="max-h-full max-w-full object-contain"
                                />
                                {fUploadedImg && (
                                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold">
                                    Upload
                                  </span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0 space-y-1.5">
                                <label
                                  htmlFor="fleet-upload"
                                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white text-xs font-bold cursor-pointer"
                                >
                                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Upload Foto Mobil</span>
                                  <input id="fleet-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                                </label>
                                <span className="text-xs text-slate-600 block leading-snug">
                                  JPG / PNG / WebP. Otomatis tampil di katalog Rental Mobil.
                                </span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-200">
                              <label htmlFor="fleet-preset" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                                Atau Pilih Foto Bawaan
                              </label>
                              <select
                                id="fleet-preset"
                                value={fPresetImg}
                                onChange={(e) => {
                                  setFPresetImg(e.target.value);
                                  setFUploadedImg('');
                                }}
                                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                              >
                                {PRESET_IMAGES.map((img) => (
                                  <option key={img.value} value={img.value}>
                                    {img.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                              Detail Jadwal Menu Tiket Travel
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="fleet-origin" className="block text-xs font-bold text-slate-700">
                              Kota / Pool Keberangkatan *
                            </label>
                            <input
                              id="fleet-origin"
                              type="text"
                              value={fOrigin}
                              onChange={(e) => setFOrigin(e.target.value)}
                              placeholder="Contoh: Jakarta (Pool Cikini)"
                              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              required
                            />
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {[
                                'Jakarta (Pool Cikini)',
                                'Bekasi (Summarecon)',
                                'Cirebon (Pool Stasiun / Kota)',
                                'Kuningan (Cirendang)',
                              ].map((city) => (
                                <button
                                  key={city}
                                  type="button"
                                  onClick={() => setFOrigin(city)}
                                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-xs font-bold"
                                >
                                  {city.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="fleet-destination" className="block text-xs font-bold text-slate-700">
                              Kota / Pool Tujuan *
                            </label>
                            <input
                              id="fleet-destination"
                              type="text"
                              value={fDestination}
                              onChange={(e) => setFDestination(e.target.value)}
                              placeholder="Contoh: Cirebon (Pool Stasiun / Kota)"
                              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              required
                            />
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {[
                                'Jakarta (Pool Cikini)',
                                'Bekasi (Summarecon)',
                                'Cirebon (Pool Stasiun / Kota)',
                                'Kuningan (Cirendang)',
                              ].map((city) => (
                                <button
                                  key={city}
                                  type="button"
                                  onClick={() => setFDestination(city)}
                                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-xs font-bold"
                                >
                                  {city.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label htmlFor="fleet-dep-time" className="block text-xs font-bold text-slate-700 mb-1">
                                Jam Berangkat *
                              </label>
                              <input
                                id="fleet-dep-time"
                                type="time"
                                value={fDepartureTime}
                                onChange={(e) => setFDepartureTime(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                                required
                              />
                            </div>
                            <div>
                              <label htmlFor="fleet-arr-time" className="block text-xs font-bold text-slate-700 mb-1">
                                Estimasi Tiba *
                              </label>
                              <input
                                id="fleet-arr-time"
                                type="time"
                                value={fArrivalTime}
                                onChange={(e) => setFArrivalTime(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label htmlFor="fleet-duration" className="block text-xs font-bold text-slate-700 mb-1">
                                Durasi Perjalanan
                              </label>
                              <input
                                id="fleet-duration"
                                type="text"
                                value={fDuration}
                                onChange={(e) => setFDuration(e.target.value)}
                                placeholder="Contoh: 3j 15m"
                                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                              />
                            </div>
                            <div>
                              <label htmlFor="fleet-seats" className="block text-xs font-bold text-slate-700 mb-1">
                                Sisa Kursi (1-14)
                              </label>
                              <input
                                id="fleet-seats"
                                type="number"
                                min="1"
                                max="14"
                                value={fAvailableSeats}
                                onChange={(e) => setFAvailableSeats(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="fleet-travel-fac" className="block text-xs font-bold text-slate-700 mb-1">
                              Fasilitas (pisahkan dengan koma)
                            </label>
                            <input
                              id="fleet-travel-fac"
                              type="text"
                              value={fTravelFacilities}
                              onChange={(e) => setFTravelFacilities(e.target.value)}
                              placeholder="AC Dingin, 14 Kursi HiAce, Reclining Seat, Full Tol Cipali"
                              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-sky-700"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="min-h-[44px] flex-1 py-3 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <Save className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {editId
                              ? 'Simpan Perubahan'
                              : fCategory === 'Rental Mobil'
                              ? 'Simpan Unit Rental'
                              : 'Simpan Paket Travel'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={resetFleetForm}
                          className="min-h-[44px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                        >
                          Batal
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </div>

              {/* Tabel Armada */}
              <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Daftar Armada &amp; Paket Travel</h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Klik status untuk ubah <strong className="text-emerald-700">Tersedia</strong> /{' '}
                      <strong className="text-amber-800">Disewa</strong>, edit detail, atau hapus unit.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['all', 'Rental Mobil', 'Paket Travel'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFleetFilter(cat)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          fleetFilter === cat
                            ? 'bg-[#102858] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat === 'all' ? 'Semua' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredFleet.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-slate-900">Belum ada armada pada kategori ini.</p>
                    <button
                      type="button"
                      onClick={() => setFleetFilter('all')}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#102858] hover:bg-[#0B1D42] text-white text-xs font-bold transition-colors"
                    >
                      Tampilkan Semua Armada
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-5 py-3.5">Layanan / Armada</th>
                          <th className="px-5 py-3.5">Kategori</th>
                          <th className="px-5 py-3.5">Harga</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredFleet.map((f) => {
                          const isAvail = f.status === 'Tersedia';
                          return (
                            <tr key={f.id} className="hover:bg-slate-50/80">
                              <td className="px-5 py-4">
                                <span className="font-extrabold text-slate-900 block">{f.name}</span>
                                <span className="text-xs text-slate-600 block">{f.spec}</span>
                              </td>
                              <td className="px-5 py-4">
                                <span
                                  className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold border ${
                                    f.category === 'Rental Mobil'
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : 'bg-sky-50 text-sky-700 border-sky-200'
                                  }`}
                                >
                                  {f.category}
                                </span>
                              </td>
                              <td className="px-5 py-4 font-mono font-extrabold text-slate-900">
                                {formatRupiah(f.price)}
                                <span className="text-xs font-sans font-semibold text-slate-600">{f.unitLabel}</span>
                              </td>
                              <td className="px-5 py-4">
                                <button
                                  type="button"
                                  onClick={() => toggleFleetStatus(f.id)}
                                  className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                                    isAvail
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                      : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${isAvail ? 'bg-emerald-700' : 'bg-amber-700'}`} aria-hidden="true" />
                                  {f.status}
                                </button>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => startEditFleet(f)}
                                    className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold text-xs"
                                  >
                                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteFleet(f)}
                                    className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Hapus</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: DATA PELANGGAN (CRM) */}
          {activeTab === 'customers' && (
            <CustomersTab
              customers={customersData}
              bookings={bookingsData}
              tickets={ticketsData}
              onSaveCustomer={handleSaveCustomer}
              onOpenTicketDetail={handleOpenTicketDetail}
              onCreateTicketForCustomer={handleCreateTicketForCustomer}
            />
          )}

          {/* TAB 5: HELPDESK / TIKET */}
          {activeTab === 'helpdesk' && (
            <HelpdeskTicketsTab
              tickets={ticketsData}
              replies={repliesData}
              customers={customersData}
              bookings={bookingsData}
              adminName={adminName}
              onCreateTicket={handleCreateTicket}
              onUpdateTicket={handleUpdateTicket}
              onAddReply={handleAddReply}
              onDeleteTicket={handleDeleteTicket}
              initialTicketId={deepLinkTicketId}
              initialCustomerId={deepLinkCustomerId}
              onClearInitial={() => {
                setDeepLinkTicketId(null);
                setDeepLinkCustomerId(null);
              }}
            />
          )}

          {/* TAB 6: ANALISIS LAYANAN */}
          {activeTab === 'analytics' && (
            <ServiceAnalyticsTab
              tickets={ticketsData}
              onOpenTicketDetail={handleOpenTicketDetail}
            />
          )}
        </main>
      </div>
    </div>
  );
}
