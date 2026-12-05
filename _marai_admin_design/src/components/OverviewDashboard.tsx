import React, { useState } from 'react';
import {
  Users,
  Layers,
  Clock,
  ShoppingBag,
  AlertTriangle,
  ChevronLeft,
  CheckCircle2,
  UserPlus,
  Eye,
  TrendingUp,
  Star,
  Wallet,
  ShieldCheck,
  BarChart2,
  Tag,
} from 'lucide-react';
import { ExportMenu } from './ExportMenu';
import { ExportFormat } from '../utils/exportReports';
import {
  ActivityItem,
  BreederVerification,
  CategoryBreed,
  CHART_SERIES,
  ChartRange,
  ListingItem,
  NavSectionId,
  OpenReport,
} from '../data/dashboardData';

interface OverviewDashboardProps {
  totalUsers: number;
  listings: ListingItem[];
  verifications: BreederVerification[];
  reports: OpenReport[];
  messagesAndRequestsCount: number;
  totalCommissionsSar: number;
  pendingPayoutsSar: number;
  categories: CategoryBreed[];
  activities: ActivityItem[];
  onNavigate: (section: NavSectionId) => void;
  onApproveAd: (id: string) => void;
  onVerifyBreeder: (id: string) => void;
  onSelectListing: (listing: ListingItem) => void;
  onExport: (format: ExportFormat) => void;
}

function buildSmoothAreaPath(
  coords: { x: number; y: number }[],
  baselineY: number
): { linePath: string; areaPath: string } {
  if (coords.length === 0) return { linePath: '', areaPath: '' };
  if (coords.length === 1) {
    const p = coords[0];
    return {
      linePath: `M ${p.x} ${p.y}`,
      areaPath: `M ${p.x} ${baselineY} L ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  const last = coords[coords.length - 1];
  const first = coords[0];
  const area = `${d} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
  return { linePath: d, areaPath: area };
}

interface KpiSparklineProps {
  id: string;
  values: number[];
  color: string;
  unitLabel?: string;
}

const KpiSparkline: React.FC<KpiSparklineProps> = ({ id, values, color, unitLabel }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 180;
  const h = 40;
  const padX = 6;
  const padTop = 7;
  const baselineY = h - 4;
  const plotH = baselineY - padTop;

  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(maxVal - minVal, 1);

  const coords = values.map((val, idx) => {
    const x =
      values.length === 1
        ? w / 2
        : padX + (idx / (values.length - 1)) * (w - padX * 2);
    const norm = (val - minVal) / span;
    const y = baselineY - norm * plotH;
    return { x, y, val };
  });

  const { linePath, areaPath } = buildSmoothAreaPath(coords, baselineY);
  const activeIdx = hoverIdx !== null ? hoverIdx : coords.length - 1;
  const activeCoord = coords[activeIdx];
  const gradId = `kpi-grad-${id}`;

  return (
    <div className="relative mt-2 w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <line
          x1={padX}
          y1={baselineY}
          x2={w - padX}
          y2={baselineY}
          stroke="#ECEEF1"
          strokeWidth="1"
        />
        <line
          x1={padX}
          y1={padTop + plotH * 0.5}
          x2={w - padX}
          y2={padTop + plotH * 0.5}
          stroke="#F1F3F5"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {activeCoord && (
          <g>
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r="6"
              fill={color}
              fillOpacity="0.18"
            />
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r="2.8"
              fill="#FFFFFF"
              stroke={color}
              strokeWidth="2"
            />
          </g>
        )}

        {coords.map((pt, idx) => (
          <rect
            key={idx}
            x={pt.x - (w / coords.length) / 2}
            y={0}
            width={w / coords.length}
            height={h}
            fill="transparent"
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
          />
        ))}
      </svg>

      {hoverIdx !== null && activeCoord && (
        <span
          className="pointer-events-none absolute -top-3 left-0 rounded bg-[#111E17] px-1.5 py-0.5 text-[9.5px] font-bold text-white tabular-nums"
        >
          {activeCoord.val}
          {unitLabel ? ` ${unitLabel}` : ''}
        </span>
      )}
    </div>
  );
};

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  totalUsers,
  listings,
  verifications,
  reports,
  messagesAndRequestsCount,
  totalCommissionsSar,
  pendingPayoutsSar,
  categories,
  activities,
  onNavigate,
  onApproveAd,
  onSelectListing,
  onExport,
}) => {
  const [chartRange, setChartRange] = useState<ChartRange>('30d');
  const [chartMetric, setChartMetric] = useState<'volumeSar' | 'inquiries'>('volumeSar');
  const [catMetric, setCatMetric] = useState<'count' | 'value'>('count');
  const [activePointIdx, setActivePointIdx] = useState<number>(6);
  const [hoveredCatId, setHoveredCatId] = useState<string | null>(null);
  const [opsTab, setOpsTab] = useState<'all' | 'pending' | 'approved'>('all');

  const pendingAds = listings.filter((l) => l.status === 'pending');
  const approvedAds = listings.filter((l) => l.status === 'approved');
  const pendingVerifs = verifications.filter((v) => v.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');

  const totalViews = listings.reduce((sum, item) => sum + item.views, 0);
  const activeMarketValue = approvedAds.reduce((sum, item) => sum + item.price, 0);
  const totalListingValue = listings.reduce((sum, item) => sum + item.price, 0) || 1;
  const totalAds = listings.length || 1;

  // Executive Segmented Donut Chart geometry (with clean arc gaps)
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const activeCatsForGap = categories.filter((c) =>
    listings.some((l) => l.category === c.name)
  ).length;
  const gapSize = activeCatsForGap > 1 ? 18 : 0;
  const usableCircumference = Math.max(40, circumference - gapSize * activeCatsForGap);

  let runningOffset = 0;
  const donutSegments = categories.map((cat) => {
    const catListings = listings.filter((l) => l.category === cat.name);
    const count = catListings.length;
    const valueSar = catListings.reduce((sum, l) => sum + l.price, 0);
    const ratio = catMetric === 'count' ? count / totalAds : valueSar / totalListingValue;
    const percentage = Math.round(ratio * 100);
    const dashLength = ratio > 0 ? Math.max(2, ratio * usableCircumference) : 0;
    const seg = {
      ...cat,
      count,
      valueSar,
      percentage,
      dashLength,
      dashOffset: -runningOffset,
    };
    if (dashLength > 0) {
      runningOffset += dashLength + gapSize;
    }
    return seg;
  });

  const activeCategory = hoveredCatId
    ? donutSegments.find((s) => s.id === hoveredCatId)
    : null;

  // Smooth SVG Area Chart geometry (viewBox 440 x 165)
  const series = CHART_SERIES[chartRange];
  const points = series.points;
  const rawMax = Math.max(
    ...points.map((p) => (chartMetric === 'volumeSar' ? p.volumeSar : p.inquiries)),
    1
  );
  const maxVal = Math.ceil(rawMax / 20) * 20;
  const totalPeriodValue = points.reduce(
    (sum, p) => sum + (chartMetric === 'volumeSar' ? p.volumeSar * 1000 : p.inquiries),
    0
  );
  const plotLeft = 36;
  const plotRight = 426;
  const plotTop = 28;
  const plotBottom = 136;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const chartCoords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? plotLeft + plotW / 2
        : plotLeft + (idx / (points.length - 1)) * plotW;
    const val = chartMetric === 'volumeSar' ? pt.volumeSar : pt.inquiries;
    const y = plotBottom - (val / maxVal) * plotH;
    return { x, y, val, ...pt };
  });

  const { linePath, areaPath } = buildSmoothAreaPath(chartCoords, plotBottom);
  const highlighted = chartCoords[activePointIdx] || chartCoords[chartCoords.length - 1];

  // Bottom operations filtered listings (3 crisp rows matching reference card height)
  const opsListings = listings
    .filter((item) => {
      if (opsTab === 'pending') return item.status === 'pending';
      if (opsTab === 'approved') return item.status === 'approved';
      return true;
    })
    .slice(0, 3);

  return (
    <div className="space-y-3.5">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-[#1D5438]" />
            <h2 className="font-display text-[19px] font-extrabold tracking-tight text-[#111827]">
              نظرة شاملة على أداء المنصة
            </h2>
          </div>
          <span className="text-xs font-medium text-[#6B7280]">
            مؤشرات السوق والمربين والعمولات في الوقت الفعلي
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block text-xs font-semibold text-[#6B7280]">
            الأحد، 29 نوفمبر 2026
          </span>
          <ExportMenu onExport={onExport} />
        </div>
      </div>

      {/* Row 1: 5 Executive KPI Cards matching Vantage vibrant icon colors + gradient sparklines */}
      <section
        aria-label="ملخص المؤشرات"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5"
      >
        {/* KPI 1: Sky Blue */}
        <button
          type="button"
          onClick={() => onNavigate('users')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-3.5 text-right shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#1D5438]/40"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3B82F6]">
              <Users className="h-4 w-4" />
            </span>
            <span dir="ltr" className="text-[11.5px] font-extrabold text-[#16A34A] tabular-nums shrink-0">
              +14.2%
            </span>
          </div>

          <span className="mt-2.5 block w-full text-[12.5px] font-bold leading-snug text-[#4B5563]">
            المربون والمستخدمون
          </span>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold leading-none text-[#111827] tabular-nums">
              {totalUsers}
            </span>
          </div>

          <KpiSparkline
            id="users"
            values={[3, 4, 4, 5, 6, 7, totalUsers]}
            color="#3B82F6"
            unitLabel="حساب"
          />
        </button>

        {/* KPI 2: Warm Amber */}
        <button
          type="button"
          onClick={() => onNavigate('ads-review')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-3.5 text-right shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#1D5438]/40"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E0] text-[#D97706]">
              <Layers className="h-4 w-4" />
            </span>
            <span dir="ltr" className="text-[11.5px] font-extrabold text-[#16A34A] tabular-nums shrink-0">
              +12.0%
            </span>
          </div>

          <span className="mt-2.5 block w-full text-[12.5px] font-bold leading-snug text-[#4B5563]">
            إجمالي الإعلانات
          </span>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold leading-none text-[#111827] tabular-nums">
              {listings.length}
            </span>
          </div>

          <KpiSparkline
            id="ads"
            values={[5, 7, 6, 9, 10, 11, listings.length]}
            color="#EAB308"
            unitLabel="إعلان"
          />
        </button>

        {/* KPI 3: Coral Red */}
        <button
          type="button"
          onClick={() => onNavigate('ads-review')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-3.5 text-right shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#1D5438]/40"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FEECEE] text-[#EF4444]">
              <Clock className="h-4 w-4" />
            </span>
            <span dir="ltr" className="text-[11.5px] font-extrabold text-[#EF4444] tabular-nums shrink-0">
              +8.0%
            </span>
          </div>

          <span className="mt-2.5 block w-full text-[12.5px] font-bold leading-snug text-[#4B5563]">
            بانتظار المراجعة
          </span>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold leading-none text-[#111827] tabular-nums">
              {pendingAds.length}
            </span>
          </div>

          <KpiSparkline
            id="pending"
            values={[1, 2, 1, 3, 2, 3, pendingAds.length]}
            color="#EF4444"
            unitLabel="مراجعة"
          />
        </button>

        {/* KPI 4: Mint Emerald — Commissions */}
        <button
          type="button"
          onClick={() => onNavigate('commissions')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-3.5 text-right shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#1D5438]/40"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E6F7EE] text-[#10B981]">
              <Wallet className="h-4 w-4" />
            </span>
            <span dir="ltr" className="text-[11.5px] font-extrabold text-[#16A34A] tabular-nums shrink-0">
              +16.5%
            </span>
          </div>

          <span className="mt-2.5 block w-full text-[12.5px] font-bold leading-snug text-[#4B5563]">
            العمولات المحصلة
          </span>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold leading-none text-[#111827] tabular-nums">
              {totalCommissionsSar.toLocaleString('en-US')}
            </span>
            <span className="text-[11.5px] font-bold text-[#6B7280] whitespace-nowrap">
              ر.س
            </span>
          </div>

          <KpiSparkline
            id="commissions"
            values={[980, 1450, 1290, 1840, 2100, 2450, totalCommissionsSar]}
            color="#10B981"
            unitLabel="ر.س"
          />
        </button>

        {/* KPI 5: Deep Forest Green — Messages & Requests */}
        <button
          type="button"
          onClick={() => onNavigate('messages-requests')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-3.5 text-right shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#1D5438]/40 sm:col-span-2 lg:col-span-1"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#1D5438]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span dir="ltr" className="text-[11.5px] font-extrabold text-[#16A34A] tabular-nums shrink-0">
              +12.4%
            </span>
          </div>

          <span className="mt-2.5 block w-full text-[12.5px] font-bold leading-snug text-[#4B5563]">
            الرسائل والطلبات
          </span>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold leading-none text-[#111827] tabular-nums">
              {messagesAndRequestsCount}
            </span>
          </div>

          <KpiSparkline
            id="services"
            values={[1, 2, 2, 3, 1, 3, messagesAndRequestsCount]}
            color="#1D5438"
            unitLabel="طلب"
          />
        </button>
      </section>

      {/* Row 2: 3 Balanced Analytics Cards (Donut 4 cols | Smooth Area Chart 5 cols | Urgent Tasks 3 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
        {/* Right Card (4 cols): Executive Categories Donut + Micro-Progress Breakdown */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Tag className="h-4 w-4 shrink-0 text-[#1D5438]" />
              <h2 className="font-display text-[14.5px] font-extrabold text-[#111827] truncate">
                الأقسام الرئيسية
              </h2>
            </div>

            <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setCatMetric('count')}
                className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap ${
                  catMetric === 'count'
                    ? 'bg-[#1D5438] text-white'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                العدد
              </button>
              <button
                type="button"
                onClick={() => setCatMetric('value')}
                className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap ${
                  catMetric === 'value'
                    ? 'bg-[#1D5438] text-white'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                القيمة
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            {/* Synced Legend with Micro Progress Bars */}
            <div className="flex-1 min-w-0 space-y-2">
              {donutSegments.map((seg) => {
                const isActive = hoveredCatId === seg.id;
                const isDimmed = hoveredCatId !== null && !isActive;

                return (
                  <button
                    key={seg.id}
                    type="button"
                    onMouseEnter={() => setHoveredCatId(seg.id)}
                    onMouseLeave={() => setHoveredCatId(null)}
                    onClick={() => onNavigate('categories')}
                    className={`block w-full rounded-lg px-2 py-1 text-right transition-all ${
                      isActive ? 'bg-[#F3F6F4]' : 'hover:bg-[#F7F8FA]'
                    } ${isDimmed ? 'opacity-50' : 'opacity-100'}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="flex items-center gap-1.5 font-bold text-[#111827] min-w-0">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="truncate">{seg.name}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 tabular-nums">
                        <span className="text-[10.5px] font-medium text-[#6B7280]">
                          {catMetric === 'count'
                            ? `${seg.count}`
                            : `${Math.round(seg.valueSar / 1000)}K`}
                        </span>
                        <span className="font-extrabold text-[#111827]">{seg.percentage}%</span>
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEF1]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(seg.percentage, 3)}%`,
                          backgroundColor: seg.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sculpted Gap-Arc SVG Donut Ring */}
            <div className="relative flex h-[140px] w-[140px] shrink-0 items-center justify-center">
              <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#F1F3F5"
                  strokeWidth="15"
                />
                {donutSegments.map(
                  (seg) =>
                    seg.dashLength > 0 && (
                      <circle
                        key={seg.id}
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={hoveredCatId === seg.id ? 19 : 15}
                        strokeLinecap="round"
                        strokeDasharray={`${seg.dashLength} ${circumference}`}
                        strokeDashoffset={seg.dashOffset}
                        opacity={hoveredCatId && hoveredCatId !== seg.id ? 0.35 : 1}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredCatId(seg.id)}
                        onMouseLeave={() => setHoveredCatId(null)}
                        onClick={() => onNavigate('categories')}
                      />
                    )
                )}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                <span className="font-display text-[19px] font-extrabold leading-none text-[#111827] tabular-nums">
                  {activeCategory
                    ? catMetric === 'count'
                      ? activeCategory.count
                      : `${Math.round(activeCategory.valueSar / 1000)}K`
                    : catMetric === 'count'
                    ? listings.length
                    : `${Math.round(totalListingValue / 1000)}K`}
                </span>
                <span className="mt-1 text-[10.5px] font-bold text-[#6B7280] truncate max-w-[78px]">
                  {activeCategory
                    ? `${activeCategory.name} · ${activeCategory.percentage}%`
                    : catMetric === 'count'
                    ? 'إجمالي العروض'
                    : 'القيمة (ر.س)'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Center Card (5 cols): Executive Interactive Area Chart */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#1D5438]" />
                <h2 className="font-display text-[14.5px] font-extrabold text-[#111827]">
                  أداء المنصة ({series.label})
                </h2>
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-display text-[16px] font-extrabold text-[#1D5438] tabular-nums">
                  {chartMetric === 'volumeSar'
                    ? `${totalPeriodValue.toLocaleString('en-US')} ر.س`
                    : `${totalPeriodValue} تواصل`}
                </span>
                <span dir="ltr" className="text-[11px] font-bold text-[#16A34A] tabular-nums">
                  +24.6%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMetric('volumeSar')}
                  className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap ${
                    chartMetric === 'volumeSar'
                      ? 'bg-[#1D5438] text-white'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  القيمة
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('inquiries')}
                  className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap ${
                    chartMetric === 'inquiries'
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  التواصل
                </button>
              </div>

              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] p-0.5">
                {(
                  [
                    { id: '7d', label: '7ي' },
                    { id: '30d', label: '30ي' },
                    { id: '90d', label: '90ي' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setChartRange(opt.id);
                      setActivePointIdx(CHART_SERIES[opt.id].points.length - 1);
                    }}
                    className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                      chartRange === opt.id
                        ? 'bg-[#111E17] text-white'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Smooth Cubic Bezier Area SVG with Vertical Crosshair */}
          <div className="relative mt-1 h-[178px] w-full">
            <svg viewBox="0 0 440 165" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="mirbaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartMetric === 'volumeSar' ? '#1E6B45' : '#3B82F6'}
                    stopOpacity="0.22"
                  />
                  <stop
                    offset="100%"
                    stopColor={chartMetric === 'volumeSar' ? '#1E6B45' : '#3B82F6'}
                    stopOpacity="0.01"
                  />
                </linearGradient>
              </defs>

              {/* Dashed Y Gridlines + Scale Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = plotBottom - ratio * plotH;
                const val = Math.round(maxVal * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={plotLeft}
                      y1={y}
                      x2={plotRight}
                      y2={y}
                      stroke="#ECEEF1"
                      strokeWidth="1"
                      strokeDasharray={ratio === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={plotLeft - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#9CA3AF] text-[9.5px] font-semibold tabular-nums"
                    >
                      {val === 0 ? '0' : chartMetric === 'volumeSar' ? `${val}K` : val}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Crosshair Guide for Active Node */}
              {highlighted && (
                <line
                  x1={highlighted.x}
                  y1={plotTop}
                  x2={highlighted.x}
                  y2={plotBottom}
                  stroke="#9CA3AF"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {/* Area + Smooth Curve */}
              <path d={areaPath} fill="url(#mirbaAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke={chartMetric === 'volumeSar' ? '#1E6B45' : '#3B82F6'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Interactive Data Nodes */}
              {chartCoords.map((pt, idx) => {
                const isActive = idx === activePointIdx;
                const strokeColor = chartMetric === 'volumeSar' ? '#1E6B45' : '#3B82F6';
                return (
                  <g key={pt.label}>
                    {isActive && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="8.5"
                        fill={strokeColor}
                        fillOpacity="0.14"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 4.5 : 3}
                      fill="#FFFFFF"
                      stroke={strokeColor}
                      strokeWidth={isActive ? 2.5 : 1.7}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setActivePointIdx(idx)}
                      onClick={() => setActivePointIdx(idx)}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setActivePointIdx(idx)}
                      onClick={() => setActivePointIdx(idx)}
                    />
                    <text
                      x={pt.x}
                      y={156}
                      textAnchor="middle"
                      className={`text-[9.5px] ${
                        isActive ? 'fill-[#111827] font-bold' : 'fill-[#6B7280] font-medium'
                      }`}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}

              {/* Floating Executive Tooltip Badge */}
              {highlighted && (
                <g
                  transform={`translate(${Math.min(
                    Math.max(highlighted.x - 52, plotLeft),
                    plotRight - 104
                  )}, ${Math.max(highlighted.y - 29, 2)})`}
                  className="pointer-events-none"
                >
                  <rect width="104" height="21" rx="6" fill="#111E17" />
                  <text
                    x="52"
                    y="14"
                    textAnchor="middle"
                    className="fill-white text-[9.5px] font-bold tabular-nums"
                  >
                    {highlighted.volumeSar}K ر.س · {highlighted.inquiries} تواصل
                  </text>
                </g>
              )}
            </svg>
          </div>
        </section>

        {/* Left Card (3 cols): Urgent Tasks */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
              <h2 className="font-display text-[14.5px] font-extrabold text-[#111827]">
                المهام العاجلة
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ads-review')}
              className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#1D5438] hover:underline whitespace-nowrap"
            >
              <span>عرض الكل</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex flex-1 flex-col justify-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('ads-review')}
              className="flex w-full items-center justify-between rounded-xl bg-[#F7F8FA] px-3 py-2 text-right transition-colors hover:bg-[#EFF1F4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FEF3C7] text-[11px] font-extrabold text-[#B45309] tabular-nums">
                  {pendingAds.length}
                </span>
                <span className="truncate text-[12px] font-bold text-[#111827]">
                  إعلانات بانتظار الاعتماد
                </span>
              </div>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('verifications')}
              className="flex w-full items-center justify-between rounded-xl bg-[#F7F8FA] px-3 py-2 text-right transition-colors hover:bg-[#EFF1F4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#DBEAFE] text-[11px] font-extrabold text-[#1D4ED8] tabular-nums">
                  {pendingVerifs.length}
                </span>
                <span className="truncate text-[12px] font-bold text-[#111827]">
                  طلبات توثيق المربين
                </span>
              </div>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports-reviews')}
              className="flex w-full items-center justify-between rounded-xl bg-[#F7F8FA] px-3 py-2 text-right transition-colors hover:bg-[#EFF1F4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FEE2E2] text-[11px] font-extrabold text-[#DC2626] tabular-nums">
                  {openReports.length}
                </span>
                <span className="truncate text-[12px] font-bold text-[#111827]">
                  بلاغات وتقييمات للمراجعة
                </span>
              </div>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('messages-requests')}
              className="flex w-full items-center justify-between rounded-xl bg-[#F7F8FA] px-3 py-2 text-right transition-colors hover:bg-[#EFF1F4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E6F7EE] text-[11px] font-extrabold text-[#1D5438] tabular-nums">
                  {messagesAndRequestsCount}
                </span>
                <span className="truncate text-[12px] font-bold text-[#111827]">
                  رسائل وطلبات المربين
                </span>
              </div>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
            </button>
          </div>
        </section>
      </div>

      {/* Row 3: 3 Balanced Bottom Cards */}
      <div className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
        {/* Bottom-Right Card (4 cols): Latest Operations & Listings */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1D5438]" />
              <h2 className="font-display text-[14.5px] font-extrabold text-[#111827]">
                أحدث الإعلانات والعمليات
              </h2>
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#F4F5F7] p-0.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'pending', label: 'مراجعة' },
                  { id: 'approved', label: 'معتمد' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOpsTab(tab.id)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    opsTab === tab.id
                      ? 'bg-[#1D5438] text-white'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 divide-y divide-[#F1F3F5]">
            {opsListings.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="flex cursor-pointer items-center justify-between gap-2 py-2.5 transition-colors hover:bg-[#F7F8FA] px-1.5 rounded-lg"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-code text-[10.5px] font-bold text-[#1D5438] shrink-0">
                    {item.breed}
                  </span>
                  <span className="truncate text-[12px] font-bold text-[#111827]">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <span className="text-[11.5px] font-extrabold text-[#111827] tabular-nums">
                    {item.price.toLocaleString('en-US')} ر.س
                  </span>
                  {item.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onApproveAd(item.id)}
                      className="rounded-md bg-[#1D5438] px-2 py-0.5 text-[10.5px] font-bold text-white hover:bg-[#16422B]"
                    >
                      اعتماد
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom-Center Card (4 cols): Recent Activities */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#3B82F6]" />
              <h2 className="font-display text-[14.5px] font-extrabold text-[#111827]">
                أحدث النشاطات
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports-settings')}
              className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#1D5438] hover:underline whitespace-nowrap"
            >
              <span>عرض الكل</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {activities.slice(0, 3).map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-2.5 rounded-xl bg-[#F7F8FA] px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E6F7EE] text-[#1D5438]">
                    {act.type === 'ad' && <Layers className="h-3.5 w-3.5" />}
                    {act.type === 'check' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {act.type === 'user' && <UserPlus className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold text-[#111827]">{act.title}</p>
                    <p className="truncate text-[10.5px] text-[#6B7280]">{act.detail}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[10.5px] font-medium text-[#6B7280]">
                  {act.timeAgo}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom-Left Card (4 cols): Quick Stats 2x2 Mini Grid */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E6E9ED] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#1D5438]" />
              <h2 className="font-display text-[14.5px] font-extrabold text-[#111827]">
                إحصائيات سريعة
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports-settings')}
              className="text-[11.5px] font-bold text-[#1D5438] hover:underline whitespace-nowrap"
            >
              التقارير
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('ads-review')}
              className="flex items-center justify-between rounded-xl bg-[#F3F8F5] px-3 py-3 text-right transition-colors hover:bg-[#E7F2EC]"
            >
              <div>
                <p className="font-display text-[17px] font-extrabold leading-none text-[#111827] tabular-nums">
                  {(totalViews / 1000).toFixed(1)}K
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#4B5563]">مشاهدات العروض</p>
              </div>
              <Eye className="h-4 w-4 shrink-0 text-[#1D5438]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('commissions')}
              className="flex items-center justify-between rounded-xl bg-[#EEF5FF] px-3 py-3 text-right transition-colors hover:bg-[#E1ECFE]"
            >
              <div>
                <p className="font-display text-[17px] font-extrabold leading-none text-[#1D4ED8] tabular-nums">
                  {pendingPayoutsSar.toLocaleString('en-US')}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#4B5563]">مدفوعات معلقة (ر.س)</p>
              </div>
              <Wallet className="h-4 w-4 shrink-0 text-[#3B82F6]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports-reviews')}
              className="flex items-center justify-between rounded-xl bg-[#FEF8E8] px-3 py-3 text-right transition-colors hover:bg-[#FDF0CC]"
            >
              <div>
                <p className="font-display text-[17px] font-extrabold leading-none text-[#111827] tabular-nums">
                  96%
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#4B5563]">تقييم المربين</p>
              </div>
              <Star className="h-4 w-4 shrink-0 text-[#F59E0B]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ads-review')}
              className="flex items-center justify-between rounded-xl bg-[#F3F8F5] px-3 py-3 text-right transition-colors hover:bg-[#E7F2EC]"
            >
              <div>
                <p className="font-display text-[17px] font-extrabold leading-none text-[#111827] tabular-nums">
                  {Math.round(activeMarketValue / 1000)}K
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#4B5563]">قيمة السوق (ر.س)</p>
              </div>
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1D5438]" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
