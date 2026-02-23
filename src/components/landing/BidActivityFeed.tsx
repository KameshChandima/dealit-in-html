"use client";

import {
  Gavel,
  TimerReset,
  ShieldCheck,
  TrendingUp,
  Flame,
  Zap,
  ArrowUpRight,
  Activity,
  BarChart3,
  Clock,
  ChevronDown,
  Check,
  Search,
  CandlestickChart,
  Target,
  ArrowUp,
  ArrowDown,
  Eye,
  Users,
  Timer,
  Award,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useCallback, memo } from "react";

// ============================================================================
// PRODUCT DATA
// ============================================================================

const PRODUCTS = [
  {
    id: "AUC-201",
    name: "TAG Heuer Carrera",
    subtitle: "Tourbillon Extreme Sport",
    basePrice: 2_850_000,
    range: "2.7M - 3.2M",
  },
  {
    id: "AUC-202",
    name: "Panerai Submersible",
    subtitle: "S Brabus Limited Edition",
    basePrice: 3_250_000,
    range: "3.1M - 3.6M",
  },
  {
    id: "AUC-203",
    name: "Angelus 3144.1HV",
    subtitle: "Microshot Edition",
    basePrice: 1_950_000,
    range: "1.8M - 2.3M",
  },
  {
    id: "AUC-204",
    name: "Ball Roadmaster",
    subtitle: "GMT Limited Edition",
    basePrice: 1_150_000,
    range: "1.0M - 1.4M",
  },
  {
    id: "AUC-205",
    name: "Skeltec",
    subtitle: "Rose Gold",
    basePrice: 1_450_000,
    range: "1.3M - 1.7M",
  },
  {
    id: "AUC-206",
    name: "Space Timer",
    subtitle: "Jupiter Edition",
    basePrice: 980_000,
    range: "900K - 1.2M",
  },
];

// ============================================================================
// TYPES
// ============================================================================

type FeedType = "bid" | "extended" | "verified" | "watch" | "trend" | "hot";
type TabType = "chart" | "activity";

export type FeedItem = {
  id: string;
  type: FeedType;
  message: string;
  ts: number;
  amount?: number;
  user?: string;
  lot?: string;
};

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type TimeFrame = "1m" | "5m" | "15m" | "1h";

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function formatAgo(ts: number, now: number) {
  if (!now) return "--";
  const s = Math.floor((now - ts) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

// Format as range (e.g., "2.84M - 2.86M") with a small deterministic variance
function formatLkrRange(n: number) {
  // Use a fixed, deterministic variance to avoid SSR/CSR mismatches
  const variance = 15000; // ±15K around the current value
  const low = n - variance;
  const high = n + variance;

  const formatVal = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
    return val.toFixed(0);
  };

  return `${formatVal(low)} - ${formatVal(high)}`;
}

function formatLkrCompact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toFixed(0);
}

function pick<T>(arr: T[], seed: number) {
  return arr[seed % arr.length];
}

function hashSeed(s: string) {
  return Array.from(s).reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
}

// Seeded random number generator for deterministic candle generation
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function generateCandles(
  basePrice: number,
  count: number,
  volatility = 0.012,
): Candle[] {
  const candles: Candle[] = [];
  // Use basePrice as seed for deterministic generation
  const seed = hashSeed(`candles-${basePrice}`);
  const random = seededRandom(seed);

  // Use a fixed base timestamp (start of a specific day) + deterministic offset
  // This ensures SSR and CSR always generate the same candles
  const fixedBaseDate = new Date("2024-01-01T00:00:00Z").getTime();
  const offset = (seed % (24 * 3600)) * 1000; // Deterministic offset within a day
  const now = fixedBaseDate + offset;

  let price = basePrice * (0.94 + random() * 0.06);

  for (let i = count - 1; i >= 0; i--) {
    const change = (random() - 0.47) * volatility * price;
    const open = price;
    const close = price + change;
    const highExtra = random() * volatility * 0.5 * price;
    const lowExtra = random() * volatility * 0.5 * price;
    const high = Math.max(open, close) + highExtra;
    const low = Math.min(open, close) - lowExtra;
    const volume = 50000 + random() * 200000;

    candles.push({ time: now - i * 60000 * 5, open, high, low, close, volume });
    price = close;
  }

  return candles;
}

// ============================================================================
// FEED STYLING
// ============================================================================

function typeStyles(type: FeedType) {
  switch (type) {
    case "bid":
      return {
        icon: <Gavel className="h-4 w-4" />,
        gradient: "from-[#0F828C] to-[#0F828C]",
        bg: "bg-[#0F828C]/10",
        border: "border-[#0F828C]/30",
        text: "text-[#0F828C]",
        textDark: "dark:text-emerald-400",
        glow: "shadow-[0_0_30px_rgba(15,130,140,0.25)]",
      };
    case "hot":
      return {
        icon: <Flame className="h-4 w-4" />,
        gradient: "from-[#320A6B] to-[#065084]",
        bg: "bg-[#320A6B]/10",
        border: "border-[#320A6B]/30",
        text: "text-[#320A6B]",
        textDark: "dark:text-violet-400",
        glow: "shadow-[0_0_30px_rgba(50,10,107,0.25)]",
      };
    case "extended":
      return {
        icon: <TimerReset className="h-4 w-4" />,
        gradient: "from-[#065084] to-[#78B9B5]",
        bg: "bg-[#065084]/10",
        border: "border-[#065084]/30",
        text: "text-[#065084]",
        textDark: "dark:text-blue-400",
        glow: "",
      };
    case "verified":
      return {
        icon: <ShieldCheck className="h-4 w-4" />,
        gradient: "from-[#78B9B5] to-[#0F828C]",
        bg: "bg-[#78B9B5]/10",
        border: "border-[#78B9B5]/30",
        text: "text-[#78B9B5]",
        textDark: "dark:text-cyan-400",
        glow: "",
      };
    case "watch":
      return {
        icon: <Eye className="h-4 w-4" />,
        gradient: "from-[#320A6B] to-[#065084]",
        bg: "bg-[#320A6B]/10",
        border: "border-[#320A6B]/30",
        text: "text-[#320A6B]",
        textDark: "dark:text-violet-400",
        glow: "",
      };
    case "trend":
    default:
      return {
        icon: <TrendingUp className="h-4 w-4" />,
        gradient: "from-[#0F828C] to-[#065084]",
        bg: "bg-[#0F828C]/10",
        border: "border-[#0F828C]/30",
        text: "text-[#0F828C]",
        textDark: "dark:text-emerald-400",
        glow: "",
      };
  }
}

function buildMockEvent(
  seedBase: number,
  basePrice?: string,
): Omit<FeedItem, "id" | "ts"> {
  const users = [
    "Kavindu P.",
    "Nethmi S.",
    "Sahan W.",
    "Ayesha F.",
    "Imasha R.",
    "Chamath D.",
    "Dilshan M.",
    "Ravindu K.",
    "Thilini J.",
    "Malik H.",
  ];
  const lots = PRODUCTS.map((p) => p.id);

  const lot = pick(lots, seedBase);
  const user = pick(users, seedBase + 3);
  const base = basePrice ? parseLkr(basePrice) : 2_850_000;
  const bump = 15_000 + (seedBase % 8) * 10_000;
  const price = base + bump * (2 + (seedBase % 7));
  const kind = seedBase % 12;

  if (kind <= 5)
    return { type: "bid", message: `placed a bid`, amount: price, user, lot };
  if (kind === 6)
    return {
      type: "hot",
      message: `Bidding war started!`,
      amount: price,
      user,
      lot,
    };
  if (kind === 7 || kind === 8) {
    const mins = 1 + (seedBase % 3);
    return { type: "extended", message: `extended by ${mins}m`, lot };
  }
  if (kind === 9)
    return { type: "verified", message: `Verified seller badge`, lot };
  if (kind === 10)
    return { type: "watch", message: `added to watchlist`, user, lot };
  return { type: "trend", message: `is trending`, lot };
}

// ============================================================================
// PRODUCT DROPDOWN COMPONENT (WITH THEME SUPPORT)
// ============================================================================

const ProductDropdown = memo(function ProductDropdown({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = PRODUCTS.find((p) => p.id === selectedId) || PRODUCTS[0];

  const filtered = useMemo(() => {
    if (!search) return PRODUCTS;
    const s = search.toLowerCase();
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.id.toLowerCase().includes(s) ||
        p.subtitle.toLowerCase().includes(s),
    );
  }, [search]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={dropdownRef} className="relative z-50">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={[
          "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 transition-all duration-200 sm:gap-4 sm:px-5",
          "bg-white hover:bg-slate-50 dark:bg-[#0c1220] dark:hover:bg-[#101828]",
          isOpen
            ? "border-[#0F828C]/50 shadow-[0_0_30px_rgba(15,130,140,0.15)]"
            : "border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20",
        ].join(" ")}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#0F828C]/20 to-[#78B9B5]/20 border border-[#0F828C]/30 sm:h-12 sm:w-12">
            <CandlestickChart className="h-5 w-5 text-[#0F828C] dark:text-emerald-400 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              {selected.name}
            </div>
            <div className="truncate text-xs text-slate-600 dark:text-white/50 sm:text-sm">
              {selected.id} • {selected.subtitle}
            </div>
          </div>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="rounded-xl border border-[#0F828C]/20 bg-[#0F828C]/10 px-4 py-2 text-left sm:text-right">
            <div className="text-[10px] uppercase tracking-wider text-[#0F828C]/70 dark:text-emerald-400/70">
              Est. Range
            </div>
            <div className="text-lg font-bold text-[#0F828C] dark:text-emerald-400">
              {selected.range}
            </div>
          </div>
          <ChevronDown
            className={`h-5 w-5 text-slate-400 dark:text-white/50 transition-transform duration-200 sm:h-6 sm:w-6 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Panel - WITH THEME SUPPORT */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.12)] animate-[dropdownIn_150ms_ease-out] dark:border-white/10 dark:bg-[#080c14] dark:shadow-[0_25px_80px_rgba(0,0,0,0.9)]">
            {/* Search */}
            <div className="border-b border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0a0f1a]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-white/40" />
                <input
                  type="text"
                  placeholder="Search auction lots..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0F828C]/50 transition-colors dark:border-white/10 dark:bg-[#0c1220] dark:text-white dark:placeholder:text-white/40"
                  autoFocus
                />
              </div>
            </div>

            {/* Options List */}
            <div className="lot-options-scroll max-h-[320px] overflow-y-auto p-2 bg-white dark:bg-[#080c14]">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-white/40">
                  No lots found matching &quot;{search}&quot;
                </div>
              ) : (
                <div className="space-y-1">
                  {filtered.map((product) => {
                    const isSelected = product.id === selectedId;
                    return (
                      <button
                        key={product.id}
                        onClick={() => {
                          onSelect(product.id);
                          setIsOpen(false);
                          setSearch("");
                        }}
                        className={[
                          "flex w-full items-center gap-4 rounded-xl px-4 py-4 transition-all duration-150",
                          isSelected
                            ? "bg-[#0F828C]/15 border-2 border-[#0F828C]/40"
                            : "bg-slate-50 hover:bg-slate-100 border-2 border-transparent hover:border-slate-200 dark:bg-[#0c1220] dark:hover:bg-[#101828] dark:hover:border-white/10",
                        ].join(" ")}
                      >
                        <div
                          className={[
                            "grid h-10 w-10 place-items-center rounded-lg text-sm font-bold",
                            isSelected
                              ? "bg-[#0F828C]/20 text-[#0F828C] dark:text-emerald-400"
                              : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-white/60",
                          ].join(" ")}
                        >
                          {product.id.split("-")[1]}
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {product.name}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-white/50">
                            {product.subtitle}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-white/40">
                            Range
                          </div>
                          <div
                            className={`text-sm font-bold ${
                              isSelected
                                ? "text-[#0F828C] dark:text-emerald-400"
                                : "text-slate-700 dark:text-white/70"
                            }`}
                          >
                            {product.range}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#0F828C]/20 dark:bg-emerald-500/20">
                            <Check className="h-5 w-5 text-[#0F828C] dark:text-emerald-400" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
});

// ============================================================================
// CANDLE CHART COMPONENT (RANGE-BASED DISPLAY)
// ============================================================================

const CandleChartSection = memo(function CandleChartSection({
  basePrice,
  height = 300,
}: {
  basePrice: number;
  selectedProduct: (typeof PRODUCTS)[0];
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [candles, setCandles] = useState<Candle[]>(() =>
    generateCandles(basePrice, 40),
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("5m");
  const [dimensions, setDimensions] = useState({ width: 600, height });

  useEffect(() => {
    setCandles(generateCandles(basePrice, 40));
  }, [basePrice]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({ width: entry.contentRect.width, height });
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [height]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCandles((prev) => {
        const lastCandle = prev[prev.length - 1];
        const change = (Math.random() - 0.47) * 0.008 * lastCandle.close;
        const newClose = lastCandle.close + change;
        const newCandle: Candle = {
          time: Date.now(),
          open: lastCandle.close,
          close: newClose,
          high:
            Math.max(lastCandle.close, newClose) +
            Math.random() * 0.003 * newClose,
          low:
            Math.min(lastCandle.close, newClose) -
            Math.random() * 0.003 * newClose,
          volume: 50000 + Math.random() * 200000,
        };
        return [...prev.slice(1), newCandle];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const chartData = useMemo(() => {
    const padding = { top: 24, right: 80, bottom: 60, left: 16 };
    const chartWidth = dimensions.width - padding.left - padding.right;
    const priceChartHeight =
      dimensions.height - padding.top - padding.bottom - 50;
    const volumeHeight = 40;

    const prices = candles.flatMap((c) => [c.high, c.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;
    const pricePadding = priceRange * 0.1;
    const maxVolume = Math.max(...candles.map((c) => c.volume));

    const candleWidth = Math.max(6, (chartWidth / candles.length) * 0.55);
    const gap =
      (chartWidth - candleWidth * candles.length) / (candles.length - 1);

    const priceToY = (price: number) =>
      padding.top +
      priceChartHeight -
      ((price - minPrice + pricePadding) / (priceRange + 2 * pricePadding)) *
        priceChartHeight;

    const volumeToHeight = (vol: number) => (vol / maxVolume) * volumeHeight;

    const lastCandle = candles[candles.length - 1];
    const firstCandle = candles[0];
    const priceChange = lastCandle.close - firstCandle.open;
    const priceChangePercent = (priceChange / firstCandle.open) * 100;
    const isUp = priceChange >= 0;

    // MA line
    const maData: { x: number; y: number }[] = [];
    for (let i = 9; i < candles.length; i++) {
      const slice = candles.slice(i - 9, i + 1);
      const avg = slice.reduce((a, c) => a + c.close, 0) / 10;
      const x = padding.left + i * (candleWidth + gap) + candleWidth / 2;
      maData.push({ x, y: priceToY(avg) });
    }

    return {
      padding,
      chartWidth,
      priceChartHeight,
      volumeHeight,
      candleWidth,
      gap,
      priceToY,
      volumeToHeight,
      minPrice: minPrice - pricePadding,
      maxPrice: maxPrice + pricePadding,
      maxVolume,
      lastCandle,
      priceChange,
      priceChangePercent,
      isUp,
      maData,
    };
  }, [candles, dimensions]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const x = e.clientX - rect.left - chartData.padding.left;
      const candleFullWidth = chartData.candleWidth + chartData.gap;
      const index = Math.floor(x / candleFullWidth);
      if (index >= 0 && index < candles.length) setHoveredIndex(index);
      else setHoveredIndex(null);
    },
    [chartData, candles.length],
  );

  const hoveredCandle = hoveredIndex !== null ? candles[hoveredIndex] : null;
  const timeFrames: TimeFrame[] = ["1m", "5m", "15m", "1h"];

  // Calculate current range display
  const currentRange = useMemo(
    () => formatLkrRange(chartData.lastCandle.close),
    [chartData.lastCandle.close],
  );

  return (
    <div className="relative">
      {/* Header - Range Display */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="text-sm text-slate-600 mb-1 dark:text-white/50">
            Current Bid Range
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight dark:text-white">
            {currentRange}
          </div>
          <div
            className={`flex items-center gap-2 mt-1 text-sm font-semibold ${
              chartData.isUp ? "text-[#0F828C]" : "text-[#320A6B]"
            }`}
          >
            {chartData.isUp ? (
              <ArrowUp className="h-4 w-4" />
            ) : (
              <ArrowDown className="h-4 w-4" />
            )}
            <span>
              {chartData.isUp ? "+" : ""}
              {chartData.priceChangePercent.toFixed(2)}%
            </span>
            <span className="text-slate-500 font-normal dark:text-white/40">
              ({chartData.isUp ? "↑" : "↓"}{" "}
              {formatLkrCompact(Math.abs(chartData.priceChange))})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white rounded-xl p-1 border border-slate-200 shadow-sm dark:bg-[#0c1220] dark:border-white/10">
            {timeFrames.map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeFrame(tf)}
                className={[
                  "rounded-lg px-4 py-2 text-xs font-bold transition-all",
                  timeFrame === tf
                    ? "bg-[#0F828C]/20 text-[#0F828C]"
                    : "text-slate-500 hover:text-slate-900 dark:text-white/40 dark:hover:text-white/70",
                ].join(" ")}
              >
                {tf}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0F828C]/10 border border-[#0F828C]/20">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F828C] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F828C]" />
            </span>
            <span className="text-xs font-semibold text-[#0F828C]">Live</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div
        ref={containerRef}
        className="relative rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm dark:border-white/10 dark:bg-[#080c14]"
      >
        {/* Tooltip - Shows Range */}
        {hoveredCandle && (
          <div className="absolute left-4 top-4 z-30 rounded-xl border border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-xl shadow-[0_20px_60px_rgba(15,23,42,0.15)] dark:border-white/20 dark:bg-[#0a0f1a]/95 dark:shadow-2xl">
            <div className="text-xs text-slate-600 mb-2 dark:text-white/50">
              Bid Range at this point
            </div>
            <div className="text-lg font-bold text-slate-900 mb-3 dark:text-white">
              {formatLkrRange(hoveredCandle.close)}
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs border-t border-slate-200 pt-3 dark:border-white/10">
              <span className="text-slate-500 dark:text-white/40">
                High Range
              </span>
              <span className="text-right font-mono text-[#0F828C]">
                {formatLkrRange(hoveredCandle.high)}
              </span>
              <span className="text-slate-500 dark:text-white/40">
                Low Range
              </span>
              <span className="text-right font-mono text-[#320A6B]">
                {formatLkrRange(hoveredCandle.low)}
              </span>
              <span className="text-slate-500 dark:text-white/40">Volume</span>
              <span className="text-right font-mono text-[#78B9B5]">
                {formatLkrCompact(hoveredCandle.volume)}
              </span>
            </div>
          </div>
        )}

        <svg
          width={dimensions.width}
          height={dimensions.height}
          className="overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="volGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="volRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="maLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="10%" stopColor="#06b6d4" stopOpacity="0.9" />
              <stop offset="90%" stopColor="#8b5cf6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid */}
          <g opacity="0.5">
            {[...Array(5)].map((_, i) => {
              const y =
                chartData.padding.top + (i * chartData.priceChartHeight) / 4;
              return (
                <line
                  key={i}
                  x1={chartData.padding.left}
                  y1={y}
                  x2={dimensions.width - chartData.padding.right}
                  y2={y}
                  stroke="white"
                  strokeOpacity="0.05"
                  strokeDasharray="4 4"
                />
              );
            })}
          </g>

          {/* MA Line */}
          {chartData.maData.length > 1 && (
            <path
              d={`M ${chartData.maData
                .map((p) => `${p.x},${p.y}`)
                .join(" L ")}`}
              fill="none"
              stroke="url(#maLine)"
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="url(#glow)"
            />
          )}

          {/* Candles */}
          <g>
            {candles.map((candle, i) => {
              const x =
                chartData.padding.left +
                i * (chartData.candleWidth + chartData.gap);
              const isGreen = candle.close >= candle.open;
              const bodyTop = chartData.priceToY(
                Math.max(candle.open, candle.close),
              );
              const bodyBottom = chartData.priceToY(
                Math.min(candle.open, candle.close),
              );
              const bodyHeight = Math.max(2, bodyBottom - bodyTop);
              const wickTop = chartData.priceToY(candle.high);
              const wickBottom = chartData.priceToY(candle.low);
              const isHovered = hoveredIndex === i;
              const isLast = i === candles.length - 1;

              return (
                <g key={i}>
                  <line
                    x1={x + chartData.candleWidth / 2}
                    y1={wickTop}
                    x2={x + chartData.candleWidth / 2}
                    y2={wickBottom}
                    stroke={isGreen ? "#10b981" : "#f43f5e"}
                    strokeWidth={isHovered ? 2 : 1.5}
                    strokeOpacity={isHovered ? 1 : 0.7}
                  />
                  <rect
                    x={x}
                    y={bodyTop}
                    width={chartData.candleWidth}
                    height={bodyHeight}
                    rx={2}
                    fill={isGreen ? "url(#greenGrad)" : "url(#redGrad)"}
                    filter={isHovered || isLast ? "url(#glow)" : undefined}
                  />
                  {isHovered && (
                    <rect
                      x={x - 2}
                      y={bodyTop - 2}
                      width={chartData.candleWidth + 4}
                      height={bodyHeight + 4}
                      rx={4}
                      fill="none"
                      stroke="white"
                      strokeOpacity="0.4"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Volume */}
          <g>
            {candles.map((candle, i) => {
              const x =
                chartData.padding.left +
                i * (chartData.candleWidth + chartData.gap);
              const isGreen = candle.close >= candle.open;
              const volumeY = dimensions.height - chartData.padding.bottom + 10;
              const barHeight = chartData.volumeToHeight(candle.volume);
              return (
                <rect
                  key={`v-${i}`}
                  x={x}
                  y={volumeY + chartData.volumeHeight - barHeight}
                  width={chartData.candleWidth}
                  height={barHeight}
                  rx={2}
                  fill={isGreen ? "url(#volGreen)" : "url(#volRed)"}
                  opacity={hoveredIndex === i ? 1 : 0.7}
                />
              );
            })}
          </g>

          {/* Price labels - Show as ranges */}
          <g>
            {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
              const price =
                chartData.minPrice +
                (chartData.maxPrice - chartData.minPrice) * (1 - pct);
              const y =
                chartData.padding.top + chartData.priceChartHeight * pct;
              return (
                <text
                  key={i}
                  x={dimensions.width - chartData.padding.right + 8}
                  y={y + 4}
                  className="fill-white/40 text-[10px] font-mono"
                >
                  {formatLkrCompact(price)}
                </text>
              );
            })}
          </g>

          {/* Current price line - Shows Range */}
          <g>
            <line
              x1={chartData.padding.left}
              y1={chartData.priceToY(chartData.lastCandle.close)}
              x2={dimensions.width - chartData.padding.right}
              y2={chartData.priceToY(chartData.lastCandle.close)}
              stroke={chartData.isUp ? "#10b981" : "#f43f5e"}
              strokeWidth="1"
              strokeDasharray="6 4"
              opacity="0.6"
            />
            <rect
              x={dimensions.width - chartData.padding.right + 4}
              y={chartData.priceToY(chartData.lastCandle.close) - 12}
              width={68}
              height={24}
              rx={6}
              fill={chartData.isUp ? "#10b981" : "#f43f5e"}
            />
            <text
              x={dimensions.width - chartData.padding.right + 38}
              y={chartData.priceToY(chartData.lastCandle.close) + 4}
              textAnchor="middle"
              className="fill-white text-[10px] font-bold"
            >
              {formatLkrCompact(chartData.lastCandle.close)}
            </text>
          </g>

          {/* Crosshair */}
          {hoveredIndex !== null && (
            <line
              x1={
                chartData.padding.left +
                hoveredIndex * (chartData.candleWidth + chartData.gap) +
                chartData.candleWidth / 2
              }
              y1={chartData.padding.top}
              x2={
                chartData.padding.left +
                hoveredIndex * (chartData.candleWidth + chartData.gap) +
                chartData.candleWidth / 2
              }
              y2={dimensions.height - chartData.padding.bottom}
              stroke="white"
              strokeOpacity="0.25"
              strokeDasharray="3 3"
            />
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-white/40">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#0F828C]" />
            <span>Bullish</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#320A6B]" />
            <span>Bearish</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded bg-gradient-to-r from-[#78B9B5] to-[#320A6B]" />
            <span>MA(10)</span>
          </div>
        </div>
        <span className="text-slate-400 dark:text-white/30">
          Hover candles for range details
        </span>
      </div>
    </div>
  );
});

// ============================================================================
// ACTIVITY FEED - WITH THEME SUPPORT
// ============================================================================

const ActivityFeedSection = memo(function ActivityFeedSection({
  items,
  newItemId,
  now,
  productById,
}: {
  items: FeedItem[];
  newItemId: string | null;
  now: number;
  productById: Map<string, (typeof PRODUCTS)[0]>;
}) {
  return (
    <div className="space-y-3">
      {items.map((it, index) => {
        const s = typeStyles(it.type);
        const isNew = it.id === newItemId;
        const product = it.lot ? productById.get(it.lot) : undefined;

        return (
          <div
            key={it.id}
            className={[
              "group relative overflow-hidden rounded-2xl border-2 transition-colors duration-300 min-h-[104px]",
              s.border,
              isNew
                ? "ring-2 ring-[#0F828C]/25 dark:ring-emerald-400/25"
                : "hover:border-slate-300 dark:hover:border-white/20",
              "bg-slate-50 dark:bg-[#0a0f1a]",
            ].join(" ")}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Background gradient */}
            <div
              className={`absolute inset-0 bg-gradient-to-r ${s.bg} to-transparent opacity-50`}
            />

            {/* Animated shimmer on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </div>

            <div className="relative flex items-center gap-4 px-5 py-4 max-[480px]:grid max-[480px]:grid-cols-[40px_minmax(0,1fr)] max-[480px]:items-start max-[480px]:gap-x-3 max-[480px]:gap-y-2 max-[480px]:px-4 max-[480px]:py-3.5">
              {/* Icon with gradient background */}
              <div
                className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg max-[480px]:h-10 max-[480px]:w-10 max-[480px]:rounded-lg`}
              >
                <div className="text-white">{s.icon}</div>
                {isNew && (
                  <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-white animate-ping" />
                )}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2 max-[480px]:flex-wrap">
                  {it.user && (
                    <span className="min-w-0 truncate font-bold text-slate-900 dark:text-white max-[480px]:text-[clamp(0.95rem,4.2vw,1.05rem)]">
                      {it.user}
                    </span>
                  )}
                  <span className="text-slate-600 dark:text-white/70 max-[480px]:text-sm max-[480px]:leading-5">
                    {it.message}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-white/40">
                  {it.lot && product && (
                    <span
                      className={`max-w-full truncate rounded-md px-2 py-0.5 text-xs font-semibold max-[480px]:px-2 max-[480px]:py-0.5 ${s.bg} ${s.text} ${s.textDark}`}
                    >
                      {product.name}
                    </span>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    <span>{formatAgo(it.ts, now)}</span>
                  </div>
                  {it.lot && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 dark:text-white/30">
                        •
                      </span>
                      <span>{it.lot}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Amount badge */}
              {it.amount && (
                <div className="shrink-0 text-right max-[480px]:col-span-2 max-[480px]:mt-1 max-[480px]:flex max-[480px]:w-full max-[480px]:items-center max-[480px]:gap-2 max-[480px]:text-left">
                  <div className="mb-0.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-white/40 max-[480px]:mb-0 max-[480px]:shrink-0">
                    Bid Range
                  </div>
                  <div
                    className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 max-[480px]:h-9 max-[480px]:min-w-0 max-[480px]:flex-1 max-[480px]:justify-center max-[480px]:px-2.5 ${s.bg} ${s.border}`}
                  >
                    <ArrowUpRight
                      className={`h-3.5 w-3.5 ${s.text} ${s.textDark}`}
                    />
                    <span
                      className={`text-sm font-bold ${s.text} ${s.textDark}`}
                    >
                      {formatLkrRange(it.amount)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function BidActivityFeed({
  title = "Bidding Analytics",
  subtitle = "Live auction insights & bid tracking",
  maxItems = 6,
  intervalMs = 2000,
  basePrice,
}: {
  title?: string;
  subtitle?: string;
  maxItems?: number;
  intervalMs?: number;
  basePrice?: string;
}) {
  const seedRef = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("chart");
  const [selectedProductId, setSelectedProductId] = useState(PRODUCTS[0].id);

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0],
    [selectedProductId],
  );

  const [items, setItems] = useState<FeedItem[]>([]);

  const [newItemId, setNewItemId] = useState<string | null>(null);
  const productById = useMemo(
    () => new Map(PRODUCTS.map((product) => [product.id, product])),
    [],
  );

  useEffect(() => {
    const tick = window.setTimeout(() => {
      setMounted(true);
      setNow(Date.now());
    }, 0);
    return () => {
      window.clearTimeout(tick);
    };
  }, []);

  useEffect(() => {
    if (!mounted || activeTab !== "activity") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [mounted, activeTab]);

  useEffect(() => {
    if (!mounted) return;
    const tick = window.setTimeout(() => {
      const initNow = Date.now();
      const initial = Array.from({ length: clamp(maxItems, 3, 10) }).map(
        (_, i) => {
          const seed = hashSeed(`init-${i}-${initNow}`);
          const e = buildMockEvent(seed, basePrice);
          return { id: `init-${i}`, ...e, ts: initNow - (i + 1) * 5500 };
        },
      );
      setItems(initial);
    }, 0);
    return () => window.clearTimeout(tick);
  }, [mounted, maxItems, basePrice]);

  useEffect(() => {
    if (!mounted || activeTab !== "activity") return;
    const id = window.setInterval(() => {
      seedRef.current += 1;
      const seed = hashSeed(`tick-${seedRef.current}-${Date.now()}`);
      const e = buildMockEvent(seed, basePrice);
      const newId = `t-${Date.now()}-${seedRef.current}`;

      setItems((prev) =>
        [{ id: newId, ...e, ts: Date.now() }, ...prev].slice(0, maxItems),
      );

      setNewItemId(newId);
      setTimeout(() => setNewItemId(null), 600);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [intervalMs, maxItems, basePrice, mounted, activeTab]);
  const tabs = useMemo(
    () => [
      {
        id: "chart" as TabType,
        label: "Price Chart",
        icon: <BarChart3 className="h-4 w-4" />,
      },
      {
        id: "activity" as TabType,
        label: "Live Activity",
        icon: <Activity className="h-4 w-4" />,
      },
    ],
    [],
  );

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300"
      aria-label="Bidding analytics"
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#0F828C]/[0.05] blur-[180px]" />
        <div className="absolute -right-40 top-20 h-[600px] w-[600px] rounded-full bg-[#78B9B5]/[0.05] blur-[180px]" />
        <div className="absolute -bottom-40 left-1/4 h-[600px] w-[600px] rounded-full bg-[#320A6B]/[0.03] blur-[180px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,80,132,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(6,80,132,0.04)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Header */}
      <div className="relative border-b border-slate-200 p-4 sm:p-6 dark:border-white/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#0F828C]/30 bg-[#0F828C]/10 px-4 py-2 mb-4">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F828C] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#0F828C]" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F828C]">
                Live Analytics
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
              {subtitle}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:gap-4">
            <div className="w-full text-center px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm dark:bg-white/5 dark:border-white/10 sm:w-auto">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 mb-1 dark:text-white/50">
                <Award className="h-3.5 w-3.5" />
                Active Lots
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {PRODUCTS.length}
              </div>
            </div>
            <div className="w-full text-center px-4 py-2 rounded-xl bg-[#0F828C]/10 border border-[#0F828C]/30 sm:w-auto">
              <div className="flex items-center justify-center gap-1.5 text-xs text-[#0F828C]/70 mb-1">
                <Users className="h-3.5 w-3.5" />
                Live Bidders
              </div>
              <div className="text-xl font-bold text-[#0F828C]">{142}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={[
                "flex w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 sm:w-auto",
                activeTab === tab.id
                  ? "bg-[#0F828C]/15 text-[#0F828C] border-2 border-[#0F828C]/40 shadow-[0_0_25px_rgba(15,130,140,0.15)]"
                  : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-2 border-transparent shadow-sm dark:bg-white/5 dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white/70",
              ].join(" ")}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="relative p-4 sm:p-6">
        {activeTab === "chart" && (
          <div className="space-y-6 animate-[fadeIn_250ms_ease-out]">
            {/* Product Dropdown */}
            <ProductDropdown
              selectedId={selectedProductId}
              onSelect={setSelectedProductId}
            />

            {/* Info Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors">
                <div className="flex items-center gap-2 text-xs text-slate-600 mb-2 dark:text-white/50">
                  <Target className="h-4 w-4 text-[#0F828C]" />
                  Estimated Range
                </div>
                <div className="text-2xl font-black text-[#0F828C]">
                  {selectedProduct.range}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors">
                <div className="flex items-center gap-2 text-xs text-slate-600 mb-2 dark:text-white/50">
                  <TrendingUp className="h-4 w-4 text-[#78B9B5]" />
                  Bid Trend
                </div>
                <div className="text-2xl font-black text-[#78B9B5]">+12.4%</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors">
                <div className="flex items-center gap-2 text-xs text-slate-600 mb-2 dark:text-white/50">
                  <Zap className="h-4 w-4 text-[#065084]" />
                  Activity Level
                </div>
                <div className="text-2xl font-black text-[#065084]">High</div>
              </div>
            </div>

            {/* Chart */}
            <CandleChartSection
              basePrice={selectedProduct.basePrice}
              selectedProduct={selectedProduct}
              height={320}
            />
          </div>
        )}

        {activeTab === "activity" && (
          <div className="animate-[fadeIn_250ms_ease-out]">
            {/* Activity header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#320A6B]/20 to-[#320A6B]/20 border border-[#320A6B]/30">
                  <Sparkles className="h-5 w-5 text-[#320A6B] dark:text-violet-400" />
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    Recent Activity
                  </div>
                  <div className="text-xs text-slate-600 dark:text-white/50">
                    All auction events in real-time
                  </div>
                </div>
              </div>
              <div className="flex w-full items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 dark:bg-white/5 dark:border-white/10 sm:w-auto">
                <Timer className="h-4 w-4 text-slate-500 dark:text-white/40" />
                <span className="text-xs text-slate-600 dark:text-white/50">
                  Updates every ~{Math.round(intervalMs / 1000)}s
                </span>
              </div>
            </div>

            <ActivityFeedSection
              items={items}
              newItemId={newItemId}
              now={now}
              productById={productById}
            />

            {/* Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/10 dark:bg-[#0c1220]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {[...Array(3)].map((_, i) => (
                    <span
                      key={i}
                      className="h-2 w-2 rounded-full bg-[#0F828C] animate-pulse"
                      style={{ animationDelay: `${i * 200}ms` }}
                    />
                  ))}
                </div>
                <span className="text-sm text-slate-600 dark:text-white/40">
                  Live feed active
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-white/30">
                Demo mode • Connect WebSocket for production
              </span>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dropdownIn {
          from {
            opacity: 0;
            transform: translateY(-10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .lot-options-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(100, 116, 139, 0.65) transparent;
        }

        .lot-options-scroll::-webkit-scrollbar {
          width: 8px;
        }

        .lot-options-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .lot-options-scroll::-webkit-scrollbar-thumb {
          border-radius: 9999px;
          background: linear-gradient(180deg, rgba(15, 130, 140, 0.55), rgba(15, 130, 140, 0.35));
          border: 2px solid transparent;
          background-clip: padding-box;
        }

        .lot-options-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, rgba(15, 130, 140, 0.75), rgba(15, 130, 140, 0.5));
          background-clip: padding-box;
        }
      `}</style>
    </section>
  );
}
