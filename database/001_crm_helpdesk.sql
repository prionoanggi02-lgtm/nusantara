-- =============================================================================
-- Migrasi Database CRM Helpdesk — Nusantara Travel & Rent Car
-- Dialek Utama: PostgreSQL / Supabase
-- Deskripsi  : Menambahkan tabel `tickets` dan `ticket_replies` yang berelasi
--              (Foreign Key) dengan tabel `customers`.
-- Catatan    : Jika tabel `customers` sudah ada di database Anda, blok
--              CREATE TABLE IF NOT EXISTS tidak akan menimpa data eksisting.
-- =============================================================================

-- 1. Tabel Pelanggan (Master CRM)
CREATE TABLE IF NOT EXISTS customers (
  id          VARCHAR(20) PRIMARY KEY,               -- Contoh: 'CST-001'
  name        VARCHAR(120) NOT NULL,
  phone       VARCHAR(30)  NOT NULL UNIQUE,
  email       VARCHAR(120),
  segment     VARCHAR(20)  NOT NULL DEFAULT 'Regular'
              CHECK (segment IN ('Regular', 'Repeat', 'VIP', 'Corporate')),
  address     TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. Tabel Tiket Helpdesk (Manajemen Keluhan & Bantuan)
CREATE TABLE IF NOT EXISTS tickets (
  id             VARCHAR(20) PRIMARY KEY,            -- Contoh: '#TKT-001'
  customer_id    VARCHAR(20) NOT NULL
                 REFERENCES customers(id)
                 ON UPDATE CASCADE
                 ON DELETE RESTRICT,
  booking_code   VARCHAR(40),                        -- Opsional: 'NST-...' / 'NSR-...'
  category       VARCHAR(40) NOT NULL
                 CHECK (category IN (
                   'Kendala Armada',
                   'Keluhan Driver',
                   'Reschedule/Jadwal',
                   'Refund/Pembayaran',
                   'Pertanyaan Umum'
                 )),
  priority       VARCHAR(15) NOT NULL DEFAULT 'Medium'
                 CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status         VARCHAR(20) NOT NULL DEFAULT 'Open'
                 CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
  subject        VARCHAR(180) NOT NULL,
  description    TEXT NOT NULL,
  assigned_to    VARCHAR(80) DEFAULT 'CS Operasional',
  csat_rating    SMALLINT
                 CHECK (csat_rating IS NULL OR (csat_rating BETWEEN 1 AND 5)),
  csat_feedback  TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at    TIMESTAMPTZ,
  CONSTRAINT chk_resolved_at_valid
    CHECK (resolved_at IS NULL OR resolved_at >= created_at)
);

-- 3. Tabel Riwayat Balasan / Catatan CS per Tiket
CREATE TABLE IF NOT EXISTS ticket_replies (
  id           VARCHAR(20) PRIMARY KEY,              -- Contoh: 'RPL-001'
  ticket_id    VARCHAR(20) NOT NULL
               REFERENCES tickets(id)
               ON UPDATE CASCADE
               ON DELETE CASCADE,
  sender_role  VARCHAR(15) NOT NULL
               CHECK (sender_role IN ('customer', 'agent', 'system')),
  sender_name  VARCHAR(120) NOT NULL,
  message      TEXT NOT NULL,
  is_internal  BOOLEAN NOT NULL DEFAULT FALSE,       -- TRUE = catatan internal sesama CS
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Index untuk mempercepat filter, pencarian, dan agregasi analitik
CREATE INDEX IF NOT EXISTS idx_tickets_customer_id ON tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status      ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority    ON tickets(priority);
CREATE INDEX IF NOT EXISTS idx_tickets_category    ON tickets(category);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at  ON tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_replies_ticket_id   ON ticket_replies(ticket_id, created_at ASC);

-- 5. Trigger otomatis pembaruan `updated_at` & `resolved_at`
CREATE OR REPLACE FUNCTION set_crm_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  IF TG_TABLE_NAME = 'tickets' THEN
    IF NEW.status IN ('Resolved', 'Closed') AND OLD.resolved_at IS NULL THEN
      NEW.resolved_at = NOW();
    ELSIF NEW.status IN ('Open', 'In Progress') THEN
      NEW.resolved_at = NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_customers_updated_at ON customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION set_crm_timestamps();

DROP TRIGGER IF EXISTS trg_tickets_timestamps ON tickets;
CREATE TRIGGER trg_tickets_timestamps
  BEFORE UPDATE ON tickets
  FOR EACH ROW EXECUTE FUNCTION set_crm_timestamps();

-- 6. Contoh Data Awal (Seed Data) — Opsional
INSERT INTO customers (id, name, phone, email, segment, address, notes)
VALUES
  ('CST-001', 'Budi Santoso', '0812-8834-1920', 'budi.santoso@example.com', 'VIP', 'Jakarta Selatan', 'Pelanggan tetap rental Innova.'),
  ('CST-002', 'Siti Rahmawati', '0857-2190-4431', 'siti.rahmawati@example.com', 'Repeat', 'Bekasi Timur', 'Sering memesan rental dengan driver.'),
  ('CST-003', 'Ahmad Rizky Pratama', '0812-3456-7890', 'ahmad.rizky@example.com', 'Repeat', 'Jakarta Pusat', 'Rute favorit Jakarta - Cirebon pagi.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tickets (
  id, customer_id, booking_code, category, priority, status,
  subject, description, assigned_to, csat_rating, csat_feedback, resolved_at
)
VALUES
  (
    '#TKT-001', 'CST-001', 'NSR-202611-4821A', 'Kendala Armada', 'High', 'Closed',
    'AC belakang kurang dingin saat siang hari',
    'AC double blower baris belakang terasa kurang dingin dibandingkan bagian depan.',
    'CS Raka', 5, 'Unit langsung dicek dan diisi ulang freon, respon sangat cepat.',
    NOW() + INTERVAL '5 hours'
  ),
  (
    '#TKT-002', 'CST-003', 'NST-202611-9821A', 'Reschedule/Jadwal', 'Medium', 'Resolved',
    'Permintaan pindah jam keberangkatan pagi ke sore',
    'Memindahkan 2 kursi shuttle Jakarta-Cirebon dari jam 09:00 ke 15:00 WIB.',
    'CS Raka', 5, 'Proses reschedule cepat dan e-ticket baru langsung dikirim.',
    NOW() + INTERVAL '2 hours'
  ),
  (
    '#TKT-003', 'CST-002', 'NSR-202611-7190A', 'Reschedule/Jadwal', 'Medium', 'In Progress',
    'Perpanjangan masa sewa mobil tambahan 1 hari',
    'Ingin memperpanjang sewa Toyota All New Avanza hingga besok sore.',
    'CS Dinda', NULL, NULL, NULL
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO ticket_replies (id, ticket_id, sender_role, sender_name, message, is_internal)
VALUES
  ('RPL-001', '#TKT-001', 'customer', 'Budi Santoso', 'AC baris belakang terasa hangat saat siang.', FALSE),
  ('RPL-002', '#TKT-001', 'agent', 'CS Raka', 'Sudah dijadwalkan pengecekan AC di bengkel pool hari ini.', FALSE),
  ('RPL-003', '#TKT-001', 'agent', 'CS Raka', 'Filter kabin dibersihkan & freon diisi penuh.', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7. Contoh Query Analitik Layanan (Dashboard Helpdesk)
-- A. KPI Utama + CSAT + Average Resolution Time (jam)
SELECT
  COUNT(*) AS total_tiket,
  COUNT(*) FILTER (WHERE status IN ('Open', 'In Progress')) AS tiket_aktif,
  COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed')) AS tiket_selesai,
  ROUND(AVG(csat_rating)::NUMERIC, 2) AS rata_rata_csat,
  ROUND(
    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0)
    FILTER (WHERE resolved_at IS NOT NULL)::NUMERIC,
    2
  ) AS avg_resolution_hours
FROM tickets;

-- B. Distribusi Tiket per Kategori Keluhan
SELECT category, COUNT(*) AS jumlah_tiket
FROM tickets
GROUP BY category
ORDER BY jumlah_tiket DESC;

-- C. Perbandingan Tiket Masuk vs Selesai per Bulan
SELECT
  TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS bulan,
  COUNT(*) AS tiket_masuk,
  COUNT(*) FILTER (WHERE resolved_at IS NOT NULL) AS tiket_selesai
FROM tickets
GROUP BY 1
ORDER BY 1 ASC;

-- =============================================================================
-- Catatan Kompatibilitas MySQL 8+ (jika menggunakan phpMyAdmin / XAMPP):
--   - Ganti `TIMESTAMPTZ` -> `DATETIME DEFAULT CURRENT_TIMESTAMP`
--   - Ganti `SMALLINT` + CHECK -> `TINYINT` (MySQL 8 mendukung CHECK constraint)
--   - Ganti `BOOLEAN` -> `TINYINT(1)`
--   - Ganti `NOW()` trigger -> `updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`
--   - Ganti `COUNT(*) FILTER (WHERE ...)` -> `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`
-- =============================================================================
