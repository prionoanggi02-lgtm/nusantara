export const FLEET_KEY = 'rental_fleet';
export const ADMIN_BOOKINGS_KEY = 'rental_bookings';
export const LATEST_BOOKING_KEY = 'nusantara_latest_booking';
export const BOOKINGS_HISTORY_KEY = 'nusantara_bookings_history';
export const HELD_SEATS_KEY = 'nusantara_held_seats';
export const ADMIN_SESSION_KEY = 'nusantara_admin_session';

export const PAYMENT_CHANNELS = [
  {
    id: 'bca',
    type: 'va',
    bankName: 'BCA Virtual Account',
    accountNumber: '8801 0812 3456 7890',
    accountHolder: 'PT NUSANTARA TRAVEL & RENT CAR',
    badge: 'Verifikasi Otomatis',
    logo: '/images/banks/bca.png',
  },
  {
    id: 'mandiri',
    type: 'va',
    bankName: 'Mandiri Virtual Account',
    accountNumber: '8902 0812 3456 7890',
    accountHolder: 'PT NUSANTARA TRAVEL & RENT CAR',
    badge: 'Otomatis 24 Jam',
    logo: '/images/banks/mandiri.png',
  },
  {
    id: 'cimb',
    type: 'va',
    bankName: 'CIMB Niaga Virtual Account',
    accountNumber: '8059 0812 3456 7890',
    accountHolder: 'PT NUSANTARA TRAVEL & RENT CAR',
    badge: 'Bebas Biaya Admin',
    logo: '/images/banks/cimb.png',
  },
  {
    id: 'bri',
    type: 'va',
    bankName: 'BRI Virtual Account (BRIVA)',
    accountNumber: '2621 0812 3456 7890',
    accountHolder: 'PT NUSANTARA TRAVEL & RENT CAR',
    badge: 'Verifikasi Otomatis',
    logo: '/images/banks/bri.png',
  },
  {
    id: 'qris',
    type: 'qris',
    bankName: 'QRIS (GoPay, OVO, DANA, ShopeePay, m-Banking)',
    accountNumber: 'NMID: ID1026008819283',
    accountHolder: 'PT NUSANTARA TRAVEL & RENT CAR',
    badge: 'Instan & Otomatis',
    logo: '/images/banks/qris.png',
  },
];

export const ALL_DESTINATIONS = [
  { value: 'jakarta-cikini', label: 'Jakarta (Pool Cikini)', isJabodetabek: true },
  { value: 'bekasi-summarecon', label: 'Bekasi (Summarecon)', isJabodetabek: true },
  { value: 'cirebon-stasiun', label: 'Cirebon (Pool Stasiun / Kota)', isJabodetabek: false },
  { value: 'kuningan-cirendang', label: 'Kuningan (Cirendang)', isJabodetabek: false },
];

export const POOL_ADDRESSES = {
  'Jakarta (Pool Cikini)': 'Pool Nusantara Cikini, Jl. Pegangsaan Timur No. 15',
  'Bekasi (Summarecon)': 'Pool Nusantara Summarecon Bekasi, Jl. Bulevar Ahmad Yani',
  'Cirebon (Pool Stasiun / Kota)': 'Pool Nusantara Stasiun, Jl. Siliwangi No. 42 Cirebon',
  'Kuningan (Cirendang)': 'Pool Nusantara Cirendang, Jl. Raya Cirendang Kuningan',
};

export const DEFAULT_FLEET = [
  {
    id: 'FL-01',
    slug: 'hiace',
    name: 'Toyota HiAce Commuter',
    category: 'Rental Mobil',
    subCategory: 'Minibus Rombongan',
    price: 1200000,
    unitLabel: '/hari',
    capacity: '14 Penumpang',
    transmission: 'Manual / Diesel',
    facilities: 'Full AC, Reclining Seat, Audio',
    spec: '14 Penumpang • Manual / Diesel',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'FL-02',
    slug: 'innova',
    name: 'Toyota Kijang Innova Reborn',
    category: 'Rental Mobil',
    subCategory: 'Premium MPV Keluarga',
    price: 650000,
    unitLabel: '/hari',
    capacity: '7 Penumpang',
    transmission: 'Manual / Automatic Diesel',
    facilities: 'Kabin Luas, AC Double Blower',
    spec: '7 Penumpang • Manual / Automatic Diesel',
    image: '/images/armada/innova.jpg',
    status: 'Disewa',
  },
  {
    id: 'FL-03',
    slug: 'avanza',
    name: 'Toyota All New Avanza',
    category: 'Rental Mobil',
    subCategory: 'MPV Keluarga Favorit',
    price: 450000,
    unitLabel: '/hari',
    capacity: '7 Penumpang',
    transmission: 'Manual / Automatic',
    facilities: 'AC Double Blower, Irit BBM',
    spec: '7 Penumpang • Manual / Automatic',
    image: '/images/armada/avanza.jpg',
    status: 'Disewa',
  },
  {
    id: 'FL-04',
    slug: 'calya',
    name: 'Toyota New Calya',
    category: 'Rental Mobil',
    subCategory: 'MPV Keluarga Ekonomis',
    price: 375000,
    unitLabel: '/hari',
    capacity: '7 Penumpang',
    transmission: 'Manual / Automatic',
    facilities: 'Full AC, Audio Bluetooth, Hemat',
    spec: '7 Penumpang • Manual / Automatic',
    image: '/images/armada/calya.jpg',
    status: 'Tersedia',
  },
  {
    id: 'FL-05',
    slug: 'brio',
    name: 'Honda Brio Satya',
    category: 'Rental Mobil',
    subCategory: 'City Car Lincah',
    price: 350000,
    unitLabel: '/hari',
    capacity: '5 Penumpang',
    transmission: 'CVT Automatic / Manual',
    facilities: 'AC Dingin, Lincah Dalam Kota',
    spec: '5 Penumpang • CVT Automatic / Manual',
    image: '/images/armada/brio.jpg',
    status: 'Tersedia',
  },
  {
    id: 'FL-06',
    slug: 'agya',
    name: 'Toyota New Agya',
    category: 'Rental Mobil',
    subCategory: 'City Car Hemat',
    price: 325000,
    unitLabel: '/hari',
    capacity: '5 Penumpang',
    transmission: 'Automatic / Manual',
    facilities: 'AC Dingin, Super Irit BBM',
    spec: '5 Penumpang • Automatic / Manual',
    image: '/images/armada/agya.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-01',
    slug: 'shuttle-jakarta-cirebon-pagi',
    name: 'Nusantara Executive Shuttle (Pagi)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Jakarta (Pool Cikini)',
    destination: 'Cirebon (Pool Stasiun / Kota)',
    departureTime: '09:00',
    arrivalTime: '12:15',
    duration: '3j 15m',
    availableSeats: 9,
    price: 135000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Jakarta (Pool Cikini) - Cirebon (Pool Stasiun / Kota) • 09:00 - 12:15 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-02',
    slug: 'shuttle-jakarta-cirebon-sore',
    name: 'Nusantara Executive Shuttle (Sore)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Jakarta (Pool Cikini)',
    destination: 'Cirebon (Pool Stasiun / Kota)',
    departureTime: '15:00',
    arrivalTime: '18:15',
    duration: '3j 15m',
    availableSeats: 14,
    price: 135000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Jakarta (Pool Cikini) - Cirebon (Pool Stasiun / Kota) • 15:00 - 18:15 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-03',
    slug: 'shuttle-bekasi-kuningan-pagi',
    name: 'Nusantara Executive Shuttle (Pagi)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Bekasi (Summarecon)',
    destination: 'Kuningan (Cirendang)',
    departureTime: '09:00',
    arrivalTime: '12:30',
    duration: '3j 30m',
    availableSeats: 12,
    price: 145000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Bekasi (Summarecon) - Kuningan (Cirendang) • 09:00 - 12:30 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-04',
    slug: 'shuttle-bekasi-kuningan-sore',
    name: 'Nusantara Executive Shuttle (Sore)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Bekasi (Summarecon)',
    destination: 'Kuningan (Cirendang)',
    departureTime: '15:00',
    arrivalTime: '18:30',
    duration: '3j 30m',
    availableSeats: 14,
    price: 145000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Bekasi (Summarecon) - Kuningan (Cirendang) • 15:00 - 18:30 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-05',
    slug: 'shuttle-cirebon-jakarta-pagi',
    name: 'Nusantara Executive Shuttle (Pagi)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Cirebon (Pool Stasiun / Kota)',
    destination: 'Jakarta (Pool Cikini)',
    departureTime: '09:00',
    arrivalTime: '12:15',
    duration: '3j 15m',
    availableSeats: 11,
    price: 135000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Cirebon (Pool Stasiun / Kota) - Jakarta (Pool Cikini) • 09:00 - 12:15 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
  {
    id: 'TR-06',
    slug: 'shuttle-kuningan-bekasi-sore',
    name: 'Nusantara Executive Shuttle (Sore)',
    category: 'Paket Travel',
    subCategory: 'Shuttle Executive',
    origin: 'Kuningan (Cirendang)',
    destination: 'Bekasi (Summarecon)',
    departureTime: '15:00',
    arrivalTime: '18:30',
    duration: '3j 30m',
    availableSeats: 14,
    price: 145000,
    unitLabel: '/kursi',
    capacity: '14 Kursi',
    transmission: 'Full Tol Cipali',
    facilities: 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Air Mineral, Full Tol Cipali',
    spec: 'Kuningan (Cirendang) - Bekasi (Summarecon) • 15:00 - 18:30 WIB',
    image: '/images/armada/hiace.jpg',
    status: 'Tersedia',
  },
];

export const DEFAULT_ADMIN_BOOKINGS = [
  {
    id: 'NSR-202611-4821A',
    customerName: 'Budi Santoso',
    customerPhone: '0812-8834-1920',
    serviceName: 'Toyota Kijang Innova Reborn',
    fleetId: 'FL-02',
    category: 'Rental Mobil',
    schedule: '21 Nov 2026 s/d 23 Nov 2026 (2 Hari • Lepas Kunci)',
    totalPrice: 1300000,
    paymentMethod: 'BCA Virtual Account (Otomatis)',
    status: 'Dikonfirmasi',
    createdAt: '2026-11-21 09:15',
  },
  {
    id: 'NSR-202611-7190A',
    customerName: 'Siti Rahmawati',
    customerPhone: '0857-2190-4431',
    serviceName: 'Toyota All New Avanza',
    fleetId: 'FL-03',
    category: 'Rental Mobil',
    schedule: '21 Nov 2026 s/d 22 Nov 2026 (1 Hari • Dengan Driver)',
    totalPrice: 650000,
    paymentMethod: 'QRIS Nasional (Otomatis)',
    status: 'Dikonfirmasi',
    createdAt: '2026-11-21 10:40',
  },
  {
    id: 'NST-202611-9821A',
    customerName: 'Ahmad Rizky Pratama',
    customerPhone: '0812-3456-7890',
    serviceName: 'Shuttle Jakarta (Cikini) - Cirebon',
    fleetId: 'TR-01',
    category: 'Paket Travel',
    schedule: '21 Nov 2026, 09:00 WIB (2 Kursi: No. 3, No. 4)',
    totalPrice: 270000,
    paymentMethod: 'Mandiri Virtual Account (Otomatis)',
    status: 'Dikonfirmasi',
    createdAt: '2026-11-21 07:30',
  },
  {
    id: 'NSR-202611-3012A',
    customerName: 'Dedi Kurniawan',
    customerPhone: '0813-7741-5509',
    serviceName: 'Honda Brio Satya',
    fleetId: 'FL-05',
    category: 'Rental Mobil',
    schedule: '18 Nov 2026 s/d 20 Nov 2026 (2 Hari • Lepas Kunci)',
    totalPrice: 700000,
    paymentMethod: 'BRI Virtual Account (Otomatis)',
    status: 'Selesai',
    createdAt: '2026-11-18 08:00',
  },
  {
    id: 'NST-202611-1145A',
    customerName: 'Rina Kusuma',
    customerPhone: '0878-9012-3345',
    serviceName: 'Shuttle Bekasi (Summarecon) - Kuningan',
    fleetId: 'TR-02',
    category: 'Paket Travel',
    schedule: '19 Nov 2026, 15:00 WIB (1 Kursi: No. 6)',
    totalPrice: 145000,
    paymentMethod: 'QRIS Nasional (Otomatis)',
    status: 'Dibatalkan',
    createdAt: '2026-11-19 11:20',
  },
];

export const MOCK_BOOKING_SAMPLE = {
  type: 'travel',
  bookingCode: 'NST-202611-9821A',
  screenTicketId: '237F0C18BD66',
  passengerCount: 1,
  passengers: [
    { no: 1, fullName: 'Ahmad Rizky Pratama', nik: '3174092108950002', phone: '+62 812-3456-7890', seat: 'No. 3' },
  ],
  passenger: {
    fullName: 'Ahmad Rizky Pratama',
    phone: '+62 812-3456-7890',
    email: 'ahmad.rizky@example.com',
    seatNumber: 'No. 3',
    idCard: '3174092108950002',
  },
  trip: {
    route: 'Jakarta (Pool Cikini) - Cirebon (Pool Stasiun / Kota)',
    originPool: 'Pool Nusantara Cikini, Jl. Pegangsaan Timur No. 15',
    destinationPool: 'Pool Nusantara Stasiun, Jl. Siliwangi No. 42 Cirebon',
    date: 'Jumat, 20 Nov 2026',
    departureTime: '09:00 WIB',
    estimatedArrival: '12:15 WIB',
    vehicle: 'Toyota HiAce Commuter (B 7721 NST)',
  },
  payment: {
    baseFare: 135000,
    uniqueCode: 0,
    totalPaid: 135000,
    method: 'BCA Virtual Account (Otomatis)',
    status: 'TERVERIFIKASI / LUNAS',
  },
};

export function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);
}

export function normalizeImagePath(img) {
  if (!img) return '/images/armada/avanza.jpg';
  if (img.startsWith('data:image/') || img.startsWith('http') || img.startsWith('/')) return img;
  return img.replace(/^\.\.\/assets\//, '/').replace(/^assets\//, '/');
}

export function normalizeFleetItem(item) {
  const def = DEFAULT_FLEET.find(
    (d) => d.id === item.id || d.name.toLowerCase() === String(item.name || '').toLowerCase()
  );
  const isTravel = (item.category || 'Rental Mobil') === 'Paket Travel';
  const origin = item.origin || (def && def.origin) || (isTravel ? 'Jakarta (Pool Cikini)' : '');
  const destination = item.destination || (def && def.destination) || (isTravel ? 'Cirebon (Pool Stasiun / Kota)' : '');
  const departureTime = item.departureTime || (def && def.departureTime) || (isTravel ? '09:00' : '');
  const arrivalTime = item.arrivalTime || (def && def.arrivalTime) || (isTravel ? '12:15' : '');
  const duration = item.duration || (def && def.duration) || (isTravel ? '3j 15m' : '');
  const availableSeats =
    item.availableSeats !== undefined && item.availableSeats !== ''
      ? Math.max(0, Math.min(14, Number(item.availableSeats) || 0))
      : def && def.availableSeats !== undefined
      ? def.availableSeats
      : 14;

  return {
    id: item.id || `${isTravel ? 'TR' : 'FL'}-${Date.now().toString().slice(-4)}`,
    slug: item.slug || (def ? def.slug : String(item.id || item.name || 'unit').toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    name: item.name || (isTravel ? 'Nusantara Executive Shuttle' : 'Armada Nusantara'),
    category: item.category || 'Rental Mobil',
    subCategory: item.subCategory || (def ? def.subCategory : isTravel ? 'Shuttle Executive' : 'Armada Rental'),
    origin,
    destination,
    departureTime,
    arrivalTime,
    duration,
    availableSeats,
    price: Number(item.price) || (def ? def.price : isTravel ? 135000 : 450000),
    unitLabel: item.unitLabel || (isTravel ? '/kursi' : '/hari'),
    capacity: item.capacity || (def ? def.capacity : isTravel ? '14 Kursi' : '7 Penumpang'),
    transmission: item.transmission || (def ? def.transmission : isTravel ? 'Full Tol Cipali' : 'Manual / Automatic'),
    facilities:
      item.facilities ||
      (def
        ? def.facilities
        : isTravel
        ? 'AC Dingin Individual, 14 Kursi HiAce, Reclining Seat, USB Port Charger, Full Tol Cipali'
        : item.spec || 'Full AC, Kabin Bersih & Terawat'),
    spec:
      item.spec ||
      (isTravel
        ? `${origin} - ${destination} • ${departureTime} - ${arrivalTime} WIB`
        : def
        ? def.spec
        : 'Unit Terawat • AC Dingin'),
    image: normalizeImagePath(item.image || (def ? def.image : isTravel ? '/images/armada/hiace.jpg' : '/images/armada/avanza.jpg')),
    status: item.status || 'Tersedia',
  };
}

export function getFleet() {
  if (typeof window === 'undefined') return DEFAULT_FLEET;
  try {
    const raw = localStorage.getItem(FLEET_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(normalizeFleetItem);
    }
  } catch (_) {}
  try {
    localStorage.setItem(FLEET_KEY, JSON.stringify(DEFAULT_FLEET));
  } catch (_) {}
  return DEFAULT_FLEET.map(normalizeFleetItem);
}

export function saveFleet(list) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FLEET_KEY, JSON.stringify(list));
  } catch (_) {}
}

export function getTravelPrice(originName = '', destName = '') {
  const fleet = getFleet().filter((f) => f.category === 'Paket Travel');
  if (fleet.length === 0) return 135000;
  const d = String(destName || '').toLowerCase();
  const o = String(originName || '').toLowerCase();
  const matched = fleet.find((f) => {
    const n = String(f.name || '').toLowerCase();
    if (d.includes('kuningan') && n.includes('kuningan')) return true;
    if (d.includes('cirebon') && n.includes('cirebon')) return true;
    if (o.includes('bekasi') && n.includes('bekasi')) return true;
    return false;
  });
  return Number((matched || fleet[0]).price) || 135000;
}

export function generateBookingCode(type = 'travel') {
  const prefix = String(type).toLowerCase() === 'rental' ? 'NSR' : 'NST';
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rand4 = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${ym}-${rand4}A`;
}

export function getAdminBookings() {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_BOOKINGS;
  let list = null;
  try {
    const raw = localStorage.getItem(ADMIN_BOOKINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
    }
  } catch (_) {}
  if (!list) {
    list = JSON.parse(JSON.stringify(DEFAULT_ADMIN_BOOKINGS));
    try { localStorage.setItem(ADMIN_BOOKINGS_KEY, JSON.stringify(list)); } catch (_) {}
  }
  return list;
}

export function saveAdminBookings(list) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_BOOKINGS_KEY, JSON.stringify(list));
  } catch (_) {}
}

export function saveCustomerBooking(booking) {
  if (typeof window === 'undefined' || !booking || !booking.bookingCode) return;
  try {
    localStorage.setItem(LATEST_BOOKING_KEY, JSON.stringify(booking));

    let history = [];
    const rawHist = localStorage.getItem(BOOKINGS_HISTORY_KEY);
    if (rawHist) {
      const parsed = JSON.parse(rawHist);
      if (Array.isArray(parsed)) history = parsed;
    }
    history = history.filter((x) => x && x.bookingCode !== booking.bookingCode);
    history.unshift(booking);
    localStorage.setItem(BOOKINGS_HISTORY_KEY, JSON.stringify(history.slice(0, 50)));

    // Sync to Admin rental_bookings
    const adminList = getAdminBookings().filter((a) => a && a.id !== booking.bookingCode);
    const isRental = booking.type === 'rental' || String(booking.bookingCode).toUpperCase().startsWith('NSR-');
    const serviceName = isRental
      ? String((booking.trip && booking.trip.route) || 'Armada Rental').replace(/^Rental\s+/i, '').replace(/\s*\([^)]*\)$/, '').trim()
      : String((booking.trip && booking.trip.route) || 'Shuttle Nusantara');

    adminList.unshift({
      id: booking.bookingCode,
      customerName: (booking.passenger && booking.passenger.fullName) || 'Pelanggan',
      customerPhone: (booking.passenger && booking.passenger.phone) || '-',
      serviceName,
      fleetId: booking.fleetId || '',
      category: isRental ? 'Rental Mobil' : 'Paket Travel',
      schedule: `${(booking.trip && booking.trip.date) || '-'}, ${(booking.trip && booking.trip.departureTime) || ''}`.trim(),
      totalPrice: (booking.payment && booking.payment.totalPaid) || 135000,
      paymentMethod: (booking.payment && booking.payment.method) || 'Virtual Account / QRIS (Otomatis)',
      status: 'Dikonfirmasi',
      createdAt: new Date().toLocaleString('id-ID'),
    });
    saveAdminBookings(adminList);

    if (isRental) {
      const fleet = getFleet();
      let changed = false;
      const updated = fleet.map((f) => {
        const matchId = booking.fleetId && (f.id === booking.fleetId || f.slug === booking.fleetId);
        const matchName = f.name.toLowerCase() === serviceName.toLowerCase();
        if (matchId || matchName) {
          changed = true;
          return { ...f, status: 'Disewa' };
        }
        return f;
      });
      if (changed) saveFleet(updated);
    }
  } catch (_) {}
}

export function updateBookingPaymentMethod(bookingCode, methodLabel, totalPaid) {
  if (typeof window === 'undefined' || !bookingCode) return;
  try {
    const rawLatest = localStorage.getItem(LATEST_BOOKING_KEY);
    if (rawLatest) {
      const latest = JSON.parse(rawLatest);
      if (latest.bookingCode === bookingCode) {
        latest.payment = { ...(latest.payment || {}), method: methodLabel, totalPaid };
        localStorage.setItem(LATEST_BOOKING_KEY, JSON.stringify(latest));
      }
    }
    const rawHist = localStorage.getItem(BOOKINGS_HISTORY_KEY);
    if (rawHist) {
      const hist = JSON.parse(rawHist);
      if (Array.isArray(hist)) {
        hist.forEach((h) => {
          if (h && h.bookingCode === bookingCode) {
            h.payment = { ...(h.payment || {}), method: methodLabel, totalPaid };
          }
        });
        localStorage.setItem(BOOKINGS_HISTORY_KEY, JSON.stringify(hist));
      }
    }
    const adminList = getAdminBookings();
    adminList.forEach((a) => {
      if (a && a.id === bookingCode) {
        a.paymentMethod = methodLabel;
        a.totalPrice = totalPaid;
      }
    });
    saveAdminBookings(adminList);
  } catch (_) {}
}

export function normalizePhone(val) {
  const digits = String(val || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('62') ? '0' + digits.slice(2) : digits;
}

export function getAllCustomerBookings() {
  if (typeof window === 'undefined') return [MOCK_BOOKING_SAMPLE];
  const list = [];
  const seen = new Set();
  const pushUnique = (item) => {
    if (!item || !item.bookingCode) return;
    const key = String(item.bookingCode).trim().toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push(item);
    }
  };
  try {
    const rawLatest = localStorage.getItem(LATEST_BOOKING_KEY);
    if (rawLatest) pushUnique(JSON.parse(rawLatest));
  } catch (_) {}
  try {
    const rawHist = localStorage.getItem(BOOKINGS_HISTORY_KEY);
    if (rawHist) {
      const parsed = JSON.parse(rawHist);
      if (Array.isArray(parsed)) parsed.forEach(pushUnique);
    }
  } catch (_) {}
  pushUnique(MOCK_BOOKING_SAMPLE);

  // Sync latest status from Admin
  try {
    const adminList = getAdminBookings();
    const statusMap = {};
    adminList.forEach((ab) => {
      if (ab && ab.id) statusMap[String(ab.id).trim().toUpperCase()] = ab.status;
    });
    list.forEach((b) => {
      const st = statusMap[String(b.bookingCode || '').trim().toUpperCase()];
      if (st && b.payment) {
        if (st === 'Selesai') b.payment.status = 'SELESAI';
        else if (st === 'Dibatalkan') b.payment.status = 'DIBATALKAN & REFUND';
        else if (st === 'Dikonfirmasi') b.payment.status = 'TERVERIFIKASI / LUNAS';
      }
    });
  } catch (_) {}

  return list;
}

export function findCustomerBooking(query) {
  const q = String(query || '').trim();
  if (!q) return null;
  const qUpper = q.toUpperCase();
  const qPhone = normalizePhone(q);
  const all = getAllCustomerBookings();

  const byCode = all.find(
    (b) =>
      String(b.bookingCode || '').trim().toUpperCase() === qUpper ||
      String(b.screenTicketId || '').trim().toUpperCase() === qUpper
  );
  if (byCode) return byCode;

  if (qPhone.length >= 8) {
    return (
      all.find((b) => {
        if (normalizePhone(b.passenger && b.passenger.phone) === qPhone) return true;
        if (Array.isArray(b.passengers)) {
          return b.passengers.some((p) => normalizePhone(p.phone) === qPhone);
        }
        return false;
      }) || null
    );
  }
  return null;
}
