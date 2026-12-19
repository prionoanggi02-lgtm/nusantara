import { getAdminBookings, normalizePhone } from './storage';

export const CUSTOMERS_KEY = 'nusantara_customers';
export const TICKETS_KEY = 'nusantara_tickets';
export const TICKET_REPLIES_KEY = 'nusantara_ticket_replies';

export const TICKET_CATEGORIES = [
  'Kendala Armada',
  'Keluhan Driver',
  'Reschedule/Jadwal',
  'Refund/Pembayaran',
  'Pertanyaan Umum',
];

export const TICKET_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

export const CUSTOMER_SEGMENTS = ['Regular', 'Repeat', 'VIP', 'Corporate'];

const DEFAULT_CUSTOMERS = [
  {
    id: 'CST-001',
    name: 'Budi Santoso',
    phone: '0812-8834-1920',
    email: 'budi.santoso@example.com',
    segment: 'VIP',
    address: 'Jakarta Selatan',
    notes: 'Pelanggan tetap rental Innova untuk perjalanan dinas luar kota.',
    createdAt: '2026-10-12T08:30:00.000Z',
  },
  {
    id: 'CST-002',
    name: 'Siti Rahmawati',
    phone: '0857-2190-4431',
    email: 'siti.rahmawati@example.com',
    segment: 'Repeat',
    address: 'Bekasi Timur',
    notes: 'Sering memesan rental dengan driver untuk kebutuhan keluarga.',
    createdAt: '2026-10-20T09:15:00.000Z',
  },
  {
    id: 'CST-003',
    name: 'Ahmad Rizky Pratama',
    phone: '0812-3456-7890',
    email: 'ahmad.rizky@example.com',
    segment: 'Repeat',
    address: 'Jakarta Pusat',
    notes: 'Rute favorit Jakarta (Cikini) - Cirebon pagi.',
    createdAt: '2026-11-01T07:00:00.000Z',
  },
  {
    id: 'CST-004',
    name: 'Dedi Kurniawan',
    phone: '0813-7741-5509',
    email: 'dedi.kurniawan@example.com',
    segment: 'Regular',
    address: 'Cirebon Kota',
    notes: 'Pengambilan unit tepat waktu dan kondisi selalu rapi.',
    createdAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'CST-005',
    name: 'Rina Kusuma',
    phone: '0878-9012-3345',
    email: 'rina.kusuma@example.com',
    segment: 'Regular',
    address: 'Bekasi Utara',
    notes: 'Pernah mengajukan refund tiket shuttle; respon cepat diprioritaskan.',
    createdAt: '2026-11-10T11:20:00.000Z',
  },
  {
    id: 'CST-006',
    name: 'PT Maju Sejahtera (Hendra)',
    phone: '0811-9023-4410',
    email: 'operasional@majusejahtera.co.id',
    segment: 'Corporate',
    address: 'Kuningan',
    notes: 'Akun korporat untuk kebutuhan antar-jemput tamu perusahaan.',
    createdAt: '2026-11-15T14:00:00.000Z',
  },
];

function makeIsoDaysAgo(daysAgo, hour = 9, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function makeIsoPlusHours(isoStr, hours) {
  const d = new Date(isoStr);
  d.setTime(d.getTime() + hours * 3600 * 1000);
  return d.toISOString();
}

function buildDefaultTickets() {
  const t1 = makeIsoDaysAgo(52, 8, 15);
  const t2 = makeIsoDaysAgo(46, 10, 30);
  const t3 = makeIsoDaysAgo(38, 13, 0);
  const t4 = makeIsoDaysAgo(27, 9, 45);
  const t5 = makeIsoDaysAgo(22, 11, 10);
  const t6 = makeIsoDaysAgo(16, 14, 20);
  const t7 = makeIsoDaysAgo(11, 8, 50);
  const t8 = makeIsoDaysAgo(6, 15, 10);
  const t9 = makeIsoDaysAgo(3, 9, 25);
  const t10 = makeIsoDaysAgo(1, 10, 5);
  const t11 = makeIsoDaysAgo(0, 8, 40);

  return [
    {
      id: '#TKT-001',
      customerId: 'CST-001',
      customerName: 'Budi Santoso',
      bookingCode: 'NSR-202611-4821A',
      category: 'Kendala Armada',
      priority: 'High',
      status: 'Closed',
      subject: 'AC belakang kurang dingin saat siang hari',
      description: 'Selama perjalanan luar kota pukul 13.00, AC double blower baris belakang terasa kurang dingin dibandingkan depan.',
      assignedTo: 'CS Raka',
      csatRating: 5,
      csatFeedback: 'Unit langsung dicek dan diganti freon, respon tim sangat cepat dan profesional.',
      createdAt: t1,
      updatedAt: makeIsoPlusHours(t1, 6),
      resolvedAt: makeIsoPlusHours(t1, 5.5),
    },
    {
      id: '#TKT-002',
      customerId: 'CST-005',
      customerName: 'Rina Kusuma',
      bookingCode: 'NST-202611-1145A',
      category: 'Refund/Pembayaran',
      priority: 'Urgent',
      status: 'Closed',
      subject: 'Pengajuan refund pembatalan tiket shuttle',
      description: 'Berhalangan berangkat karena jadwal mendadak kantor, mohon proses refund pembayaran QRIS.',
      assignedTo: 'CS Dinda',
      csatRating: 4,
      csatFeedback: 'Dana sudah masuk ke rekening dalam waktu kurang dari 1x24 jam.',
      createdAt: t2,
      updatedAt: makeIsoPlusHours(t2, 12),
      resolvedAt: makeIsoPlusHours(t2, 10),
    },
    {
      id: '#TKT-003',
      customerId: 'CST-003',
      customerName: 'Ahmad Rizky Pratama',
      bookingCode: 'NST-202611-9821A',
      category: 'Reschedule/Jadwal',
      priority: 'Medium',
      status: 'Resolved',
      subject: 'Permintaan pindah jam keberangkatan pagi ke sore',
      description: 'Ingin memindahkan 2 kursi shuttle Jakarta-Cirebon dari jam 09:00 ke jadwal 15:00 hari yang sama.',
      assignedTo: 'CS Raka',
      csatRating: 5,
      csatFeedback: 'Proses reschedule mudah tanpa ribet, e-ticket baru langsung dikirim.',
      createdAt: t3,
      updatedAt: makeIsoPlusHours(t3, 2.5),
      resolvedAt: makeIsoPlusHours(t3, 2),
    },
    {
      id: '#TKT-004',
      customerId: 'CST-002',
      customerName: 'Siti Rahmawati',
      bookingCode: 'NSR-202611-7190A',
      category: 'Keluhan Driver',
      priority: 'High',
      status: 'Closed',
      subject: 'Driver terlambat 25 menit dari titik jemput',
      description: 'Driver dijadwalkan menjemput pukul 07:30 di Bekasi, namun baru tiba sekitar pukul 07:55 tanpa kabar awal.',
      assignedTo: 'CS Dinda',
      csatRating: 3,
      csatFeedback: 'Terima kasih atas permintaan maaf dan kompensasi voucher, semoga lebih tepat waktu.',
      createdAt: t4,
      updatedAt: makeIsoPlusHours(t4, 8),
      resolvedAt: makeIsoPlusHours(t4, 7),
    },
    {
      id: '#TKT-005',
      customerId: 'CST-006',
      customerName: 'PT Maju Sejahtera (Hendra)',
      bookingCode: '',
      category: 'Pertanyaan Umum',
      priority: 'Low',
      status: 'Closed',
      subject: 'Penawaran paket sewa bulanan untuk operasional kantor',
      description: 'Apakah tersedia tarif khusus corporate untuk penyewaan 2 unit Innova dan 1 unit HiAce selama 3 bulan?',
      assignedTo: 'CS Raka',
      csatRating: 5,
      csatFeedback: 'Proposal dan rincian harga sangat jelas dan cepat diterima.',
      createdAt: t5,
      updatedAt: makeIsoPlusHours(t5, 4),
      resolvedAt: makeIsoPlusHours(t5, 3.5),
    },
    {
      id: '#TKT-006',
      customerId: 'CST-004',
      customerName: 'Dedi Kurniawan',
      bookingCode: 'NSR-202611-3012A',
      category: 'Kendala Armada',
      priority: 'Medium',
      status: 'Resolved',
      subject: 'Wiper depan berbunyi saat hujan deras',
      description: 'Karet wiper sisi kanan sedikit menggores kaca dan menimbulkan suara saat perjalanan malam.',
      assignedTo: 'CS Bayu',
      csatRating: 4,
      csatFeedback: 'Sudah ditindaklanjuti dengan baik oleh tim mekanik.',
      createdAt: t6,
      updatedAt: makeIsoPlusHours(t6, 5),
      resolvedAt: makeIsoPlusHours(t6, 4.5),
    },
    {
      id: '#TKT-007',
      customerId: 'CST-003',
      customerName: 'Ahmad Rizky Pratama',
      bookingCode: 'NST-202611-9821A',
      category: 'Pertanyaan Umum',
      priority: 'Low',
      status: 'Resolved',
      subject: 'Konfirmasi batas maksimal bagasi per penumpang',
      description: 'Apakah diperbolehkan membawa 1 koper kabin dan 1 dus oleh-oleh berukuran sedang tanpa biaya tambahan?',
      assignedTo: 'CS Dinda',
      csatRating: 5,
      csatFeedback: 'Informasi lengkap dan ramah.',
      createdAt: t7,
      updatedAt: makeIsoPlusHours(t7, 1.5),
      resolvedAt: makeIsoPlusHours(t7, 1),
    },
    {
      id: '#TKT-008',
      customerId: 'CST-001',
      customerName: 'Budi Santoso',
      bookingCode: 'NSR-202611-4821A',
      category: 'Refund/Pembayaran',
      priority: 'High',
      status: 'Resolved',
      subject: 'Invoice faktur pajak belum terkirim ke email',
      description: 'Pembayaran VA BCA sudah lunas namun bukti invoice resmi untuk reimburse kantor belum masuk.',
      assignedTo: 'CS Bayu',
      csatRating: 4,
      csatFeedback: 'Invoice PDF sudah diterima dan sesuai format perusahaan.',
      createdAt: t8,
      updatedAt: makeIsoPlusHours(t8, 3.5),
      resolvedAt: makeIsoPlusHours(t8, 3),
    },
    {
      id: '#TKT-009',
      customerId: 'CST-002',
      customerName: 'Siti Rahmawati',
      bookingCode: 'NSR-202611-7190A',
      category: 'Reschedule/Jadwal',
      priority: 'Medium',
      status: 'In Progress',
      subject: 'Perpanjangan masa sewa mobil tambahan 1 hari',
      description: 'Ingin memperpanjang durasi rental Toyota All New Avanza hingga besok sore karena agenda keluarga bertambah.',
      assignedTo: 'CS Raka',
      csatRating: null,
      csatFeedback: '',
      createdAt: t9,
      updatedAt: makeIsoPlusHours(t9, 2),
      resolvedAt: null,
    },
    {
      id: '#TKT-010',
      customerId: 'CST-006',
      customerName: 'PT Maju Sejahtera (Hendra)',
      bookingCode: '',
      category: 'Keluhan Driver',
      priority: 'Urgent',
      status: 'Open',
      subject: 'Driver belum mengonfirmasi titik jemput rombongan tamu',
      description: 'Tamu dari stasiun dijadwalkan tiba 2 jam lagi namun belum ada pesan konfirmasi nomor plat dari driver bertugas.',
      assignedTo: 'CS Dinda',
      csatRating: null,
      csatFeedback: '',
      createdAt: t10,
      updatedAt: t10,
      resolvedAt: null,
    },
    {
      id: '#TKT-011',
      customerId: 'CST-005',
      customerName: 'Rina Kusuma',
      bookingCode: '',
      category: 'Kendala Armada',
      priority: 'Medium',
      status: 'In Progress',
      subject: 'Port USB charger kursi nomor 5 tidak berfungsi',
      description: 'Saat perjalanan Bekasi-Kuningan kemarin port charger USB di baris kedua sebelah kiri mati.',
      assignedTo: 'CS Bayu',
      csatRating: null,
      csatFeedback: '',
      createdAt: t11,
      updatedAt: makeIsoPlusHours(t11, 1),
      resolvedAt: null,
    },
  ];
}

function buildDefaultReplies() {
  return [
    {
      id: 'RPL-001',
      ticketId: '#TKT-001',
      senderRole: 'customer',
      senderName: 'Budi Santoso',
      message: 'AC di bagian belakang terasa hangat saat cuaca siang. Mohon dicek sebelum pemesanan berikutnya.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(52, 8, 20),
    },
    {
      id: 'RPL-002',
      ticketId: '#TKT-001',
      senderRole: 'agent',
      senderName: 'CS Raka',
      message: 'Terima kasih laporannya Pak Budi. Unit Innova Reborn sudah dijadwalkan pengecekan AC & pengisian ulang freon di bengkel pool hari ini.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(52, 10, 0),
    },
    {
      id: 'RPL-003',
      ticketId: '#TKT-001',
      senderRole: 'agent',
      senderName: 'CS Raka',
      message: 'Catatan mekanik: Filter kabin dibersihkan dan freon diisi penuh. Suhu kabin belakang normal kembali.',
      isInternal: true,
      createdAt: makeIsoDaysAgo(52, 13, 30),
    },
    {
      id: 'RPL-004',
      ticketId: '#TKT-002',
      senderRole: 'agent',
      senderName: 'CS Dinda',
      message: 'Halo Ibu Rina, pembatalan tiket NST-202611-1145A telah diverifikasi. Pengembalian dana QRIS diproses ke rekening asal.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(46, 12, 15),
    },
    {
      id: 'RPL-005',
      ticketId: '#TKT-002',
      senderRole: 'agent',
      senderName: 'CS Dinda',
      message: 'Refund selesai ditransfer sebesar Rp145.000. Bukti transfer telah dikirimkan via WhatsApp resmi.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(46, 20, 30),
    },
    {
      id: 'RPL-006',
      ticketId: '#TKT-003',
      senderRole: 'agent',
      senderName: 'CS Raka',
      message: 'Kursi No. 3 & No. 4 masih tersedia pada jadwal 15:00 WIB. E-ticket baru sudah diterbitkan dan kursi pagi dilepas kembali.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(38, 15, 0),
    },
    {
      id: 'RPL-007',
      ticketId: '#TKT-004',
      senderRole: 'agent',
      senderName: 'CS Dinda',
      message: 'Kami mohon maaf atas keterlambatan driver akibat kemacetan tol Bekasi. Kami telah memberikan teguran dan mengirimkan voucher diskon 15%.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(27, 16, 0),
    },
    {
      id: 'RPL-008',
      ticketId: '#TKT-009',
      senderRole: 'agent',
      senderName: 'CS Raka',
      message: 'Sedang mengecek ketersediaan jadwal Toyota All New Avanza untuk hari esok bersama tim pool.',
      isInternal: false,
      createdAt: makeIsoDaysAgo(3, 11, 25),
    },
    {
      id: 'RPL-009',
      ticketId: '#TKT-011',
      senderRole: 'agent',
      senderName: 'CS Bayu',
      message: 'Koordinasi dengan teknisi pool Cirebon untuk pengecekan soket USB HiAce B 7721 NST saat unit kembali sore ini.',
      isInternal: true,
      createdAt: makeIsoDaysAgo(0, 9, 40),
    },
  ];
}

function safeRead(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  return null;
}

function safeWrite(key, data) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (_) {}
}

export function getNextCustomerId(customers) {
  const maxNum = (customers || []).reduce((max, c) => {
    const m = String(c.id || '').match(/(\d+)/);
    return m ? Math.max(max, parseInt(m[1], 10)) : max;
  }, 0);
  return `CST-${String(maxNum + 1).padStart(3, '0')}`;
}

export function getNextTicketId(tickets) {
  const maxNum = (tickets || []).reduce((max, t) => {
    const m = String(t.id || '').match(/(\d+)/);
    return m ? Math.max(max, parseInt(m[1], 10)) : max;
  }, 0);
  return `#TKT-${String(maxNum + 1).padStart(3, '0')}`;
}

export function getCustomers() {
  if (typeof window === 'undefined') return DEFAULT_CUSTOMERS;
  let customers = safeRead(CUSTOMERS_KEY, null);
  if (!customers || customers.length === 0) {
    customers = JSON.parse(JSON.stringify(DEFAULT_CUSTOMERS));
  }

  // Auto-sync any new customers from bookings so CRM stays integrated
  const bookings = getAdminBookings();
  const knownPhones = new Set(customers.map((c) => normalizePhone(c.phone)).filter(Boolean));
  const knownNames = new Set(customers.map((c) => String(c.name || '').trim().toLowerCase()).filter(Boolean));

  let changed = !safeRead(CUSTOMERS_KEY, null);
  bookings.forEach((b) => {
    const phoneNorm = normalizePhone(b.customerPhone);
    const nameKey = String(b.customerName || '').trim().toLowerCase();
    if (!nameKey) return;
    if ((phoneNorm && knownPhones.has(phoneNorm)) || knownNames.has(nameKey)) return;

    const newCustomer = {
      id: getNextCustomerId(customers),
      name: b.customerName,
      phone: b.customerPhone || '-',
      email: '',
      segment: 'Regular',
      address: '-',
      notes: `Ditambahkan otomatis dari pesanan ${b.id}.`,
      createdAt: new Date().toISOString(),
    };
    customers.push(newCustomer);
    if (phoneNorm) knownPhones.add(phoneNorm);
    knownNames.add(nameKey);
    changed = true;
  });

  if (changed) safeWrite(CUSTOMERS_KEY, customers);
  return customers;
}

export function saveCustomers(list) {
  safeWrite(CUSTOMERS_KEY, list);
}

export function getTickets() {
  if (typeof window === 'undefined') return buildDefaultTickets();
  let list = safeRead(TICKETS_KEY, null);
  if (!list || list.length === 0) {
    list = buildDefaultTickets();
    safeWrite(TICKETS_KEY, list);
  }
  return list;
}

export function saveTickets(list) {
  safeWrite(TICKETS_KEY, list);
}

export function getTicketReplies() {
  if (typeof window === 'undefined') return buildDefaultReplies();
  let list = safeRead(TICKET_REPLIES_KEY, null);
  if (!list) {
    list = buildDefaultReplies();
    safeWrite(TICKET_REPLIES_KEY, list);
  }
  return list;
}

export function saveTicketReplies(list) {
  safeWrite(TICKET_REPLIES_KEY, list);
}

export function resetCrmData() {
  const customers = JSON.parse(JSON.stringify(DEFAULT_CUSTOMERS));
  const tickets = buildDefaultTickets();
  const replies = buildDefaultReplies();
  saveCustomers(customers);
  saveTickets(tickets);
  saveTicketReplies(replies);
  return { customers, tickets, replies };
}

export function submitCustomerTicket({
  name,
  phone,
  email = '',
  bookingCode = '',
  category,
  priority = 'Medium',
  subject,
  description,
}) {
  const customers = getCustomers();
  const phoneNorm = normalizePhone(phone);
  const nameKey = String(name || '').trim().toLowerCase();

  let customer = customers.find(
    (c) => (phoneNorm && normalizePhone(c.phone) === phoneNorm) || String(c.name || '').trim().toLowerCase() === nameKey
  );

  const nowIso = new Date().toISOString();
  if (!customer) {
    customer = {
      id: getNextCustomerId(customers),
      name: String(name || 'Pelanggan').trim(),
      phone: String(phone || '-').trim(),
      email: String(email || '').trim(),
      segment: 'Regular',
      address: '-',
      notes: 'Terdaftar otomatis melalui Pusat Bantuan Pelanggan.',
      createdAt: nowIso,
    };
    saveCustomers([customer, ...customers]);
  } else if (email && !customer.email) {
    const updatedCustomers = customers.map((c) =>
      c.id === customer.id ? { ...c, email: String(email).trim() } : c
    );
    saveCustomers(updatedCustomers);
  }

  const tickets = getTickets();
  const ticketId = getNextTicketId(tickets);
  const newTicket = {
    id: ticketId,
    customerId: customer.id,
    customerName: customer.name,
    bookingCode: String(bookingCode || '').trim().toUpperCase(),
    category: TICKET_CATEGORIES.includes(category) ? category : TICKET_CATEGORIES[0],
    priority: TICKET_PRIORITIES.includes(priority) ? priority : 'Medium',
    status: 'Open',
    subject: String(subject || '').trim(),
    description: String(description || '').trim(),
    assignedTo: 'CS Operasional',
    csatRating: null,
    csatFeedback: '',
    createdAt: nowIso,
    updatedAt: nowIso,
    resolvedAt: null,
  };
  saveTickets([newTicket, ...tickets]);

  const replies = getTicketReplies();
  const sysReply = {
    id: `RPL-${Date.now()}`,
    ticketId,
    senderRole: 'system',
    senderName: 'Sistem Helpdesk',
    message: `Tiket ${ticketId} diajukan oleh pelanggan (${customer.name}) melalui halaman Pusat Bantuan.`,
    isInternal: false,
    createdAt: nowIso,
  };
  saveTicketReplies([...replies, sysReply]);

  return { ticket: newTicket, customer };
}

export function findCustomerTickets(query) {
  const clean = String(query || '').trim();
  if (!clean) return [];
  const qUpper = clean.toUpperCase().replace(/^#/, '');
  const qPhone = normalizePhone(clean);
  const tickets = getTickets();
  const customers = getCustomers();

  const matchingCustomerIds = new Set();
  if (qPhone.length >= 8) {
    customers.forEach((c) => {
      if (normalizePhone(c.phone) === qPhone) matchingCustomerIds.add(c.id);
    });
  }

  return tickets
    .filter((t) => {
      const tid = String(t.id || '').toUpperCase().replace(/^#/, '');
      if (tid === qUpper) return true;
      if (t.bookingCode && String(t.bookingCode).toUpperCase() === qUpper) return true;
      if (matchingCustomerIds.has(t.customerId)) return true;
      return false;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addCustomerReply(ticketId, customerName, message) {
  const nowIso = new Date().toISOString();
  const replies = getTicketReplies();
  const newReply = {
    id: `RPL-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    ticketId,
    senderRole: 'customer',
    senderName: String(customerName || 'Pelanggan').trim(),
    message: String(message || '').trim(),
    isInternal: false,
    createdAt: nowIso,
  };
  const updatedReplies = [...replies, newReply];
  saveTicketReplies(updatedReplies);

  const tickets = getTickets().map((t) => (t.id === ticketId ? { ...t, updatedAt: nowIso } : t));
  saveTickets(tickets);
  return { reply: newReply, replies: updatedReplies, tickets };
}

export function submitTicketCsat(ticketId, rating, feedback = '') {
  const cleanRating = Math.max(1, Math.min(5, Number(rating) || 0));
  const nowIso = new Date().toISOString();
  const tickets = getTickets().map((t) =>
    t.id === ticketId
      ? {
          ...t,
          csatRating: cleanRating,
          csatFeedback: String(feedback || '').trim(),
          updatedAt: nowIso,
        }
      : t
  );
  saveTickets(tickets);
  return tickets;
}

export function getCustomerBookings(customer, allBookings) {
  if (!customer) return [];
  const custPhone = normalizePhone(customer.phone);
  const custName = String(customer.name || '').trim().toLowerCase();
  return (allBookings || []).filter((b) => {
    const bPhone = normalizePhone(b.customerPhone);
    const bName = String(b.customerName || '').trim().toLowerCase();
    if (custPhone && bPhone && custPhone === bPhone) return true;
    return custName && bName && custName === bName;
  });
}

export function formatDateTimeId(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (_) {
    return '-';
  }
}

export function formatDurationHours(hours) {
  if (!hours || hours <= 0 || Number.isNaN(hours)) return '0j 0m';
  const totalMin = Math.round(hours * 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} menit`;
  if (m === 0) return `${h} jam`;
  return `${h}j ${m}m`;
}

export function computeHelpdeskStats(tickets) {
  const list = tickets || [];
  const total = list.length;
  const openCount = list.filter((t) => t.status === 'Open').length;
  const inProgressCount = list.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = list.filter((t) => t.status === 'Resolved').length;
  const closedCount = list.filter((t) => t.status === 'Closed').length;
  const activeCount = openCount + inProgressCount;
  const finishedCount = resolvedCount + closedCount;

  const rated = list.filter((t) => typeof t.csatRating === 'number' && t.csatRating >= 1 && t.csatRating <= 5);
  const avgCsat = rated.length > 0 ? rated.reduce((s, t) => s + t.csatRating, 0) / rated.length : 0;

  // Average Resolution Time (hours)
  const resolvedWithTime = list.filter((t) => t.resolvedAt && t.createdAt);
  const avgResolutionHours =
    resolvedWithTime.length > 0
      ? resolvedWithTime.reduce((sum, t) => {
          const diffMs = Math.max(0, new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime());
          return sum + diffMs / (1000 * 60 * 60);
        }, 0) / resolvedWithTime.length
      : 0;

  // Distribution by category
  const byCategory = TICKET_CATEGORIES.map((category) => ({
    category,
    count: list.filter((t) => t.category === category).length,
  }));

  // Distribution by priority
  const byPriority = TICKET_PRIORITIES.map((priority) => ({
    priority,
    count: list.filter((t) => t.priority === priority).length,
  }));

  // Weekly trend (last 6 weeks)
  const now = new Date();
  const weeklyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const incoming = list.filter((t) => {
      const c = new Date(t.createdAt);
      return c >= start && c <= end;
    }).length;
    const completed = list.filter((t) => {
      if (!t.resolvedAt) return false;
      const r = new Date(t.resolvedAt);
      return r >= start && r <= end;
    }).length;

    const label = start.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    weeklyTrend.push({ label, incoming, completed });
  }

  // Monthly trend (last 6 months)
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();

    const incoming = list.filter((t) => {
      const c = new Date(t.createdAt);
      return c.getFullYear() === year && c.getMonth() === month;
    }).length;
    const completed = list.filter((t) => {
      if (!t.resolvedAt) return false;
      const r = new Date(t.resolvedAt);
      return r.getFullYear() === year && r.getMonth() === month;
    }).length;

    const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    monthlyTrend.push({ label, incoming, completed });
  }

  return {
    total,
    openCount,
    inProgressCount,
    resolvedCount,
    closedCount,
    activeCount,
    finishedCount,
    ratedCount: rated.length,
    avgCsat,
    avgResolutionHours,
    byCategory,
    byPriority,
    weeklyTrend,
    monthlyTrend,
  };
}
