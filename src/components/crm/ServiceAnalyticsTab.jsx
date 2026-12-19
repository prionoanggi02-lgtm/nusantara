'use client';

import { useState, useMemo } from 'react';
import {
  Ticket,
  Clock,
  CheckCircle2,
  Star,
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  AlertTriangle,
  Timer,
  ExternalLink,
} from 'lucide-react';
import { computeHelpdeskStats, formatDurationHours, formatDateTimeId } from '@/lib/crmStorage';
import { PriorityBadge, TicketStatusBadge } from './crmUi';

const CATEGORY_COLORS = [
  '#1B4F72', // Biru Royal
  '#00A8E8', // Biru Sian
  '#2E73A3', // Royal Mid
  '#35BCEF', // Cyan Light
  '#084C6B', // Deep Teal Blue
];

const SLA_TARGET_HOURS = 8;

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildDonutArc(cx, cy, r, startAngle, endAngle) {
  const sweep = endAngle - startAngle;
  if (sweep >= 359.99) {
    return [
      `M ${cx} ${cy - r}`,
      `A ${r} ${r} 0 1 1 ${cx} ${cy + r}`,
      `A ${r} ${r} 0 1 1 ${cx} ${cy - r}`,
    ].join(' ');
  }
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = sweep <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function ServiceAnalyticsTab({ tickets, onOpenTicketDetail }) {
  const [catChartType, setCatChartType] = useState('bar'); // 'bar' | 'pie'
  const [trendRange, setTrendRange] = useState('weekly'); // 'weekly' | 'monthly'
  const [hoveredCat, setHoveredCat] = useState(null);
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState(null);

  const stats = useMemo(() => computeHelpdeskStats(tickets), [tickets]);
  const trendData = trendRange === 'weekly' ? stats.weeklyTrend : stats.monthlyTrend;

  const maxCatCount = useMemo(
    () => Math.max(1, ...stats.byCategory.map((c) => c.count)),
    [stats.byCategory]
  );
  const maxTrendVal = useMemo(
    () => Math.max(1, ...trendData.flatMap((d) => [d.incoming, d.completed])),
    [trendData]
  );

  const pieSlices = useMemo(() => {
    const total = stats.total || 1;
    let current = 0;
    return stats.byCategory.map((item, idx) => {
      const pct = (item.count / total) * 100;
      const angle = (item.count / total) * 360;
      const startAngle = current;
      const endAngle = current + angle;
      current = endAngle;
      return {
        ...item,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
        pct,
        startAngle,
        endAngle,
      };
    });
  }, [stats.byCategory, stats.total]);

  const urgentOpenTickets = useMemo(
    () =>
      tickets
        .filter(
          (t) =>
            (t.status === 'Open' || t.status === 'In Progress') &&
            (t.priority === 'Urgent' || t.priority === 'High')
        )
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [tickets]
  );

  const slaMet = stats.avgResolutionHours === 0 || stats.avgResolutionHours <= SLA_TARGET_HOURS;
  const slaRatioPct = Math.min(100, Math.round((stats.avgResolutionHours / SLA_TARGET_HOURS) * 100));

  return (
    <div className="space-y-6">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-royal-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              Total Tiket Masuk
            </span>
            <div className="w-10 h-10 rounded-2xl bg-royal-50 border border-royal-200 text-royal-700 flex items-center justify-center">
              <Ticket className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black font-mono text-royal-800 block">{stats.total}</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-1 block">
              Akumulasi seluruh laporan &amp; bantuan
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cerulean-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              Tiket Aktif
            </span>
            <div className="w-10 h-10 rounded-2xl bg-cerulean-50 border border-cerulean-200 text-cerulean-600 flex items-center justify-center">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black font-mono text-cerulean-700 block">{stats.activeCount}</span>
            <span className="text-[11px] font-semibold text-cerulean-700 mt-1 block">
              {stats.openCount} Open • {stats.inProgressCount} In Progress
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              Tiket Selesai
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black font-mono text-emerald-700 block">{stats.finishedCount}</span>
            <span className="text-[11px] font-semibold text-emerald-700 mt-1 block">
              {stats.resolvedCount} Resolved • {stats.closedCount} Closed
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-royal-700 to-royal-800 p-5 rounded-3xl text-white shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-cerulean-200 uppercase tracking-wider">
              Rata-rata CSAT
            </span>
            <div className="w-10 h-10 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-300" aria-hidden="true" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black font-mono">
                {stats.ratedCount > 0 ? stats.avgCsat.toFixed(1) : '0.0'}
              </span>
              <span className="text-sm font-bold text-cerulean-200">/ 5.0</span>
            </div>
            <div className="flex items-center gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-3.5 h-3.5 ${
                    n <= Math.round(stats.avgCsat) ? 'fill-amber-300 text-amber-300' : 'text-white/30'
                  }`}
                  aria-hidden="true"
                />
              ))}
              <span className="ml-1.5 text-[11px] text-royal-100">({stats.ratedCount} ulasan)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Average Resolution Time Indicator */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-royal-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cerulean-50 border border-cerulean-200 text-cerulean-600 flex items-center justify-center shrink-0">
              <Timer className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-royal-700 uppercase tracking-wider block">
                Average Resolution Time (Rata-rata Waktu Penyelesaian)
              </span>
              <div className="flex flex-wrap items-baseline gap-3 mt-1">
                <span className="text-2xl sm:text-3xl font-black font-mono text-royal-800">
                  {formatDurationHours(stats.avgResolutionHours)}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    slaMet
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {slaMet ? `Memenuhi SLA (≤ ${SLA_TARGET_HOURS} jam)` : `Melewati Target SLA (${SLA_TARGET_HOURS} jam)`}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Dihitung otomatis dari selisih waktu tiket dibuat hingga status berubah menjadi{' '}
                <strong>Resolved / Closed</strong>.
              </p>
            </div>
          </div>

          <div className="w-full md:w-72 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>Progres terhadap Target SLA</span>
              <span className="font-mono text-royal-800">{slaRatioPct}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  slaMet ? 'bg-gradient-to-r from-royal-700 to-cerulean-500' : 'bg-rose-500'
                }`}
                style={{ width: `${slaRatioPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>0 jam</span>
              <span>Target: {SLA_TARGET_HOURS} jam</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Chart 1: Category Distribution (Bar / Pie toggle) */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-royal-100 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-royal-800">Tiket per Kategori Keluhan</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribusi jenis kendala yang paling sering dilaporkan pelanggan
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setCatChartType('bar')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  catChartType === 'bar'
                    ? 'bg-royal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-royal-700'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bar</span>
              </button>
              <button
                type="button"
                onClick={() => setCatChartType('pie')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  catChartType === 'pie'
                    ? 'bg-royal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-royal-700'
                }`}
              >
                <PieChartIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pie</span>
              </button>
            </div>
          </div>

          {catChartType === 'bar' ? (
            <div className="space-y-3.5 pt-1">
              {stats.byCategory.map((item, idx) => {
                const widthPct = stats.total > 0 ? Math.round((item.count / maxCatCount) * 100) : 0;
                const sharePct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                return (
                  <div
                    key={item.category}
                    onMouseEnter={() => setHoveredCat(item.category)}
                    onMouseLeave={() => setHoveredCat(null)}
                    className="space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{item.category}</span>
                      <span className="font-mono font-extrabold text-royal-800">
                        {item.count} tiket <span className="text-slate-400 font-semibold">({sharePct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-6 rounded-xl bg-slate-100 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-lg transition-all duration-500 flex items-center justify-end pr-2"
                        style={{
                          width: `${item.count > 0 ? Math.max(widthPct, 8) : 0}%`,
                          backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                          opacity: hoveredCat && hoveredCat !== item.category ? 0.55 : 1,
                        }}
                      >
                        {item.count > 0 && (
                          <span className="text-[10px] font-black text-white">{item.count}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
              <div className="relative w-48 h-48 shrink-0">
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  <circle cx="100" cy="100" r="70" fill="none" stroke="#E2E8F0" strokeWidth="34" />
                  {stats.total > 0 &&
                    pieSlices.map((slice) =>
                      slice.count > 0 ? (
                        <path
                          key={slice.category}
                          d={buildDonutArc(100, 100, 70, slice.startAngle, slice.endAngle)}
                          fill="none"
                          stroke={slice.color}
                          strokeWidth={hoveredCat === slice.category ? 38 : 34}
                          className="transition-all duration-200 cursor-pointer"
                          onMouseEnter={() => setHoveredCat(slice.category)}
                          onMouseLeave={() => setHoveredCat(null)}
                        />
                      ) : null
                    )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-2xl font-black font-mono text-royal-800">
                    {hoveredCat
                      ? stats.byCategory.find((c) => c.category === hoveredCat)?.count ?? 0
                      : stats.total}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase max-w-[90px] leading-tight">
                    {hoveredCat || 'Total Tiket'}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2">
                {pieSlices.map((slice) => (
                  <div
                    key={slice.category}
                    onMouseEnter={() => setHoveredCat(slice.category)}
                    onMouseLeave={() => setHoveredCat(null)}
                    className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                      hoveredCat === slice.category ? 'bg-royal-50' : ''
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-bold text-slate-800 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{slice.category}</span>
                    </span>
                    <span className="font-mono font-bold text-royal-800 whitespace-nowrap">
                      {slice.count} ({Math.round(slice.pct)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: Incoming vs Completed Comparison (Weekly / Monthly) */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-royal-100 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-royal-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cerulean-600" aria-hidden="true" />
                <span>Tiket Masuk vs Tiket Selesai</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan volume keluhan masuk dan kecepatan penyelesaian
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setTrendRange('weekly')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  trendRange === 'weekly'
                    ? 'bg-royal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-royal-700'
                }`}
              >
                Per Minggu
              </button>
              <button
                type="button"
                onClick={() => setTrendRange('monthly')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  trendRange === 'monthly'
                    ? 'bg-royal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-royal-700'
                }`}
              >
                Per Bulan
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-royal-700" aria-hidden="true" />
              Tiket Masuk
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-cerulean-500" aria-hidden="true" />
              Tiket Selesai
            </span>
          </div>

          <div className="overflow-x-auto">
            <svg viewBox="0 0 460 220" className="w-full min-w-[340px] h-auto" role="img" aria-label="Grafik perbandingan tiket masuk dan selesai">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 180 - ratio * 150;
                const val = Math.round(ratio * maxTrendVal);
                return (
                  <g key={ratio}>
                    <line x1="36" y1={y} x2="448" y2={y} stroke="#E2E8F0" strokeDasharray={ratio === 0 ? '' : '4 4'} />
                    <text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="#64748B" fontWeight="600">
                      {val}
                    </text>
                  </g>
                );
              })}

              {trendData.map((d, idx) => {
                const groupWidth = (448 - 44) / trendData.length;
                const cx = 44 + idx * groupWidth + groupWidth / 2;
                const barW = 20;
                const inH = (d.incoming / maxTrendVal) * 150;
                const coH = (d.completed / maxTrendVal) * 150;
                const isHovered = hoveredTrendIdx === idx;
                return (
                  <g
                    key={d.label}
                    onMouseEnter={() => setHoveredTrendIdx(idx)}
                    onMouseLeave={() => setHoveredTrendIdx(null)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <rect
                        x={cx - 28}
                        y="20"
                        width="56"
                        height="162"
                        rx="8"
                        fill="#F0F6FA"
                      />
                    )}
                    {/* Incoming bar */}
                    <rect
                      x={cx - barW - 2}
                      y={180 - inH}
                      width={barW}
                      height={Math.max(inH, d.incoming > 0 ? 4 : 0)}
                      rx="5"
                      fill="#1B4F72"
                    />
                    {d.incoming > 0 && (
                      <text
                        x={cx - barW / 2 - 2}
                        y={175 - inH}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#1B4F72"
                        fontWeight="800"
                      >
                        {d.incoming}
                      </text>
                    )}
                    {/* Completed bar */}
                    <rect
                      x={cx + 2}
                      y={180 - coH}
                      width={barW}
                      height={Math.max(coH, d.completed > 0 ? 4 : 0)}
                      rx="5"
                      fill="#00A8E8"
                    />
                    {d.completed > 0 && (
                      <text
                        x={cx + barW / 2 + 2}
                        y={175 - coH}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#006E9C"
                        fontWeight="800"
                      >
                        {d.completed}
                      </text>
                    )}
                    <text
                      x={cx}
                      y="200"
                      textAnchor="middle"
                      fontSize="10"
                      fill={isHovered ? '#1B4F72' : '#475569'}
                      fontWeight={isHovered ? '800' : '600'}
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Priority Distribution + Urgent Open Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white p-5 sm:p-6 rounded-3xl border border-royal-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-black text-royal-800">Distribusi Prioritas</h3>
            <p className="text-xs text-slate-500 mt-0.5">Sebaran tiket berdasarkan tingkat urgensi</p>
          </div>
          <div className="space-y-3">
            {stats.byPriority.map((p) => {
              const pct = stats.total > 0 ? Math.round((p.count / stats.total) * 100) : 0;
              return (
                <div key={p.priority} className="flex items-center justify-between gap-3">
                  <PriorityBadge priority={p.priority} />
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-royal-700 to-cerulean-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-extrabold text-slate-800 w-12 text-right">
                    {p.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-royal-100 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-royal-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
                <span>Tiket Prioritas Tinggi yang Masih Aktif</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perlu penanganan segera untuk menjaga SLA &amp; skor CSAT
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
              {urgentOpenTickets.length} Tiket
            </span>
          </div>

          {urgentOpenTickets.length === 0 ? (
            <div className="p-8 text-center text-xs font-semibold text-emerald-700 bg-emerald-50/40">
              Bagus! Tidak ada tiket High/Urgent yang masih tertunda saat ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {urgentOpenTickets.map((t) => (
                <div
                  key={t.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-royal-50/40"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-xs text-royal-700">{t.id}</span>
                      <PriorityBadge priority={t.priority} />
                      <TicketStatusBadge status={t.status} />
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-1 truncate">{t.subject}</p>
                    <p className="text-[11px] text-slate-500">
                      {t.customerName} • {formatDateTimeId(t.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTicketDetail?.(t.id)}
                    className="min-h-[34px] inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-royal-700 hover:bg-royal-800 text-white text-xs font-bold shrink-0 self-start sm:self-center"
                  >
                    <span>Tangani</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
