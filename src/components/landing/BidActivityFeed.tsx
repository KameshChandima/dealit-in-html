"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
    Gavel,
    TimerReset,
    ShieldCheck,
    TrendingUp,
    TrendingDown,
    Bell,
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

// ============================================================================
// PRODUCT DATA
// ============================================================================

const PRODUCTS = [
    { id: "AUC-201", name: "TAG Heuer Carrera", subtitle: "Tourbillon Extreme Sport", basePrice: 2_850_000, range: "2.7M - 3.2M" },
    { id: "AUC-202", name: "Panerai Submersible", subtitle: "S Brabus Limited Edition", basePrice: 3_250_000, range: "3.1M - 3.6M" },
    { id: "AUC-203", name: "Angelus 3144.1HV", subtitle: "Microshot Edition", basePrice: 1_950_000, range: "1.8M - 2.3M" },
    { id: "AUC-204", name: "Ball Roadmaster", subtitle: "GMT Limited Edition", basePrice: 1_150_000, range: "1.0M - 1.4M" },
    { id: "AUC-205", name: "Skeltec", subtitle: "Rose Gold", basePrice: 1_450_000, range: "1.3M - 1.7M" },
    { id: "AUC-206", name: "Space Timer", subtitle: "Jupiter Edition", basePrice: 980_000, range: "900K - 1.2M" },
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

function formatAgo(ts: number) {
    const s = Math.floor((Date.now() - ts) / 1000);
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

// Format as range (e.g., "2.84M - 2.86M") with ±10-20 LKR variance
function formatLkrRange(n: number) {
    const variance = 10000 + Math.random() * 10000; // 10K-20K variance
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

function formatCompact(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return n.toString();
}

function pick<T>(arr: T[], seed: number) {
    return arr[seed % arr.length];
}

function hashSeed(s: string) {
    return Array.from(s).reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
}

function generateCandles(basePrice: number, count: number, volatility = 0.012): Candle[] {
    const candles: Candle[] = [];
    let price = basePrice * (0.94 + Math.random() * 0.06);
    const now = Date.now();

    for (let i = count - 1; i >= 0; i--) {
        const change = (Math.random() - 0.47) * volatility * price;
        const open = price;
        const close = price + change;
        const highExtra = Math.random() * volatility * 0.5 * price;
        const lowExtra = Math.random() * volatility * 0.5 * price;
        const high = Math.max(open, close) + highExtra;
        const low = Math.min(open, close) - lowExtra;
        const volume = 50000 + Math.random() * 200000;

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
                gradient: "from-emerald-500 to-emerald-600",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/30",
                text: "text-emerald-400",
                glow: "shadow-[0_0_30px_rgba(16,185,129,0.25)]",
            };
        case "hot":
            return {
                icon: <Flame className="h-4 w-4" />,
                gradient: "from-orange-500 to-red-500",
                bg: "bg-orange-500/10",
                border: "border-orange-500/30",
                text: "text-orange-400",
                glow: "shadow-[0_0_30px_rgba(249,115,22,0.25)]",
            };
        case "extended":
            return {
                icon: <TimerReset className="h-4 w-4" />,
                gradient: "from-amber-500 to-yellow-500",
                bg: "bg-amber-500/10",
                border: "border-amber-500/30",
                text: "text-amber-400",
                glow: "",
            };
        case "verified":
            return {
                icon: <ShieldCheck className="h-4 w-4" />,
                gradient: "from-cyan-500 to-blue-500",
                bg: "bg-cyan-500/10",
                border: "border-cyan-500/30",
                text: "text-cyan-400",
                glow: "",
            };
        case "watch":
            return {
                icon: <Eye className="h-4 w-4" />,
                gradient: "from-violet-500 to-purple-500",
                bg: "bg-violet-500/10",
                border: "border-violet-500/30",
                text: "text-violet-400",
                glow: "",
            };
        case "trend":
        default:
            return {
                icon: <TrendingUp className="h-4 w-4" />,
                gradient: "from-indigo-500 to-blue-500",
                bg: "bg-indigo-500/10",
                border: "border-indigo-500/30",
                text: "text-indigo-400",
                glow: "",
            };
    }
}

function buildMockEvent(seedBase: number, basePrice?: string): Omit<FeedItem, "id" | "ts"> {
    const users = [
        "Kavindu P.", "Nethmi S.", "Sahan W.", "Ayesha F.", "Imasha R.",
        "Chamath D.", "Dilshan M.", "Ravindu K.", "Thilini J.", "Malik H.",
    ];
    const lots = PRODUCTS.map(p => p.id);

    const lot = pick(lots, seedBase);
    const user = pick(users, seedBase + 3);
    const base = basePrice ? parseLkr(basePrice) : 2_850_000;
    const bump = 15_000 + ((seedBase % 8) * 10_000);
    const price = base + bump * (2 + (seedBase % 7));
    const kind = seedBase % 12;

    if (kind <= 5) return { type: "bid", message: `placed a bid`, amount: price, user, lot };
    if (kind === 6) return { type: "hot", message: `Bidding war started!`, amount: price, user, lot };
    if (kind === 7 || kind === 8) {
        const mins = 1 + (seedBase % 3);
        return { type: "extended", message: `extended by ${mins}m`, lot };
    }
    if (kind === 9) return { type: "verified", message: `Verified seller badge`, lot };
    if (kind === 10) return { type: "watch", message: `added to watchlist`, user, lot };
    return { type: "trend", message: `is trending`, lot };
}

// ============================================================================
// PRODUCT DROPDOWN COMPONENT (FIXED)
// ============================================================================

function ProductDropdown({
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
                p.subtitle.toLowerCase().includes(s)
        );
    }, [search]);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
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
                    "flex items-center gap-4 w-full rounded-2xl border-2 px-5 py-4 transition-all duration-200",
                    "bg-[#0c1220] hover:bg-[#101828]",
                    isOpen
                        ? "border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]"
                        : "border-white/10 hover:border-white/20",
                ].join(" ")}
            >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30">
                    <CandlestickChart className="h-6 w-6 text-emerald-400" />
                </div>
                <div className="flex-1 text-left">
                    <div className="text-base font-bold text-white">{selected.name}</div>
                    <div className="text-sm text-white/50">{selected.id} • {selected.subtitle}</div>
                </div>
                <div className="text-right px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-400/70">Est. Range</div>
                    <div className="text-lg font-bold text-emerald-400">{selected.range}</div>
                </div>
                <ChevronDown className={`h-6 w-6 text-white/50 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown Panel - FIXED VISIBILITY */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

                    {/* Dropdown */}
                    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border-2 border-white/10 bg-[#080c14] shadow-[0_25px_80px_rgba(0,0,0,0.9)] animate-[dropdownIn_150ms_ease-out]">
                        {/* Search */}
                        <div className="border-b border-white/10 bg-[#0a0f1a] p-4">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" />
                                <input
                                    type="text"
                                    placeholder="Search auction lots..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-xl border-2 border-white/10 bg-[#0c1220] py-3 pl-12 pr-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-emerald-500/50 transition-colors"
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* Options List */}
                        <div className="max-h-[320px] overflow-y-auto p-2 bg-[#080c14]">
                            {filtered.length === 0 ? (
                                <div className="py-8 text-center text-sm text-white/40">
                                    No lots found matching "{search}"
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
                                                        ? "bg-emerald-500/15 border-2 border-emerald-500/40"
                                                        : "bg-[#0c1220] hover:bg-[#101828] border-2 border-transparent hover:border-white/10",
                                                ].join(" ")}
                                            >
                                                <div className={[
                                                    "grid h-10 w-10 place-items-center rounded-lg text-sm font-bold",
                                                    isSelected ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/60"
                                                ].join(" ")}>
                                                    {product.id.split("-")[1]}
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <div className="text-sm font-semibold text-white">{product.name}</div>
                                                    <div className="text-xs text-white/50">{product.subtitle}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[10px] uppercase tracking-wider text-white/40">Range</div>
                                                    <div className={`text-sm font-bold ${isSelected ? "text-emerald-400" : "text-white/70"}`}>
                                                        {product.range}
                                                    </div>
                                                </div>
                                                {isSelected && (
                                                    <div className="grid h-8 w-8 place-items-center rounded-full bg-emerald-500/20">
                                                        <Check className="h-5 w-5 text-emerald-400" />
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
}

// ============================================================================
// CANDLE CHART COMPONENT (RANGE-BASED DISPLAY)
// ============================================================================

function CandleChartSection({
    basePrice,
    selectedProduct,
    height = 300,
}: {
    basePrice: number;
    selectedProduct: typeof PRODUCTS[0];
    height?: number;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [candles, setCandles] = useState<Candle[]>(() => generateCandles(basePrice, 40));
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
                    high: Math.max(lastCandle.close, newClose) + Math.random() * 0.003 * newClose,
                    low: Math.min(lastCandle.close, newClose) - Math.random() * 0.003 * newClose,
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
        const priceChartHeight = dimensions.height - padding.top - padding.bottom - 50;
        const volumeHeight = 40;

        const prices = candles.flatMap((c) => [c.high, c.low]);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const priceRange = maxPrice - minPrice || 1;
        const pricePadding = priceRange * 0.1;
        const maxVolume = Math.max(...candles.map((c) => c.volume));

        const candleWidth = Math.max(6, (chartWidth / candles.length) * 0.55);
        const gap = (chartWidth - candleWidth * candles.length) / (candles.length - 1);

        const priceToY = (price: number) =>
            padding.top + priceChartHeight - ((price - minPrice + pricePadding) / (priceRange + 2 * pricePadding)) * priceChartHeight;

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
            padding, chartWidth, priceChartHeight, volumeHeight, candleWidth, gap,
            priceToY, volumeToHeight, minPrice: minPrice - pricePadding,
            maxPrice: maxPrice + pricePadding, maxVolume, lastCandle,
            priceChange, priceChangePercent, isUp, maData,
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
        [chartData, candles.length]
    );

    const hoveredCandle = hoveredIndex !== null ? candles[hoveredIndex] : null;
    const timeFrames: TimeFrame[] = ["1m", "5m", "15m", "1h"];

    // Calculate current range display
    const currentRange = useMemo(() => formatLkrRange(chartData.lastCandle.close), [chartData.lastCandle.close]);

    return (
        <div className="relative">
            {/* Header - Range Display */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                    <div className="text-sm text-white/50 mb-1">Current Bid Range</div>
                    <div className="text-3xl font-black text-white tracking-tight">
                        {currentRange}
                    </div>
                    <div className={`flex items-center gap-2 mt-1 text-sm font-semibold ${chartData.isUp ? "text-emerald-400" : "text-rose-400"}`}>
                        {chartData.isUp ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                        <span>{chartData.isUp ? "+" : ""}{chartData.priceChangePercent.toFixed(2)}%</span>
                        <span className="text-white/40 font-normal">
                            ({chartData.isUp ? "↑" : "↓"} {formatLkrCompact(Math.abs(chartData.priceChange))})
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-[#0c1220] rounded-xl p-1 border border-white/10">
                        {timeFrames.map((tf) => (
                            <button
                                key={tf}
                                onClick={() => setTimeFrame(tf)}
                                className={[
                                    "rounded-lg px-4 py-2 text-xs font-bold transition-all",
                                    timeFrame === tf
                                        ? "bg-emerald-500/20 text-emerald-400"
                                        : "text-white/40 hover:text-white/70",
                                ].join(" ")}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                        </span>
                        <span className="text-xs font-semibold text-emerald-400">Live</span>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div ref={containerRef} className="relative rounded-2xl border border-white/10 bg-[#080c14] overflow-hidden">
                {/* Tooltip - Shows Range */}
                {hoveredCandle && (
                    <div className="absolute left-4 top-4 z-30 rounded-xl border border-white/20 bg-[#0a0f1a]/95 px-5 py-4 backdrop-blur-xl shadow-2xl">
                        <div className="text-xs text-white/50 mb-2">Bid Range at this point</div>
                        <div className="text-lg font-bold text-white mb-3">{formatLkrRange(hoveredCandle.close)}</div>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs border-t border-white/10 pt-3">
                            <span className="text-white/40">High Range</span>
                            <span className="text-right font-mono text-emerald-400">{formatLkrRange(hoveredCandle.high)}</span>
                            <span className="text-white/40">Low Range</span>
                            <span className="text-right font-mono text-rose-400">{formatLkrRange(hoveredCandle.low)}</span>
                            <span className="text-white/40">Volume</span>
                            <span className="text-right font-mono text-cyan-400">{formatLkrCompact(hoveredCandle.volume)}</span>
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
                            const y = chartData.padding.top + (i * chartData.priceChartHeight) / 4;
                            return (
                                <line key={i} x1={chartData.padding.left} y1={y} x2={dimensions.width - chartData.padding.right} y2={y}
                                    stroke="white" strokeOpacity="0.05" strokeDasharray="4 4" />
                            );
                        })}
                    </g>

                    {/* MA Line */}
                    {chartData.maData.length > 1 && (
                        <path
                            d={`M ${chartData.maData.map((p) => `${p.x},${p.y}`).join(" L ")}`}
                            fill="none" stroke="url(#maLine)" strokeWidth="2.5" strokeLinecap="round" filter="url(#glow)"
                        />
                    )}

                    {/* Candles */}
                    <g>
                        {candles.map((candle, i) => {
                            const x = chartData.padding.left + i * (chartData.candleWidth + chartData.gap);
                            const isGreen = candle.close >= candle.open;
                            const bodyTop = chartData.priceToY(Math.max(candle.open, candle.close));
                            const bodyBottom = chartData.priceToY(Math.min(candle.open, candle.close));
                            const bodyHeight = Math.max(2, bodyBottom - bodyTop);
                            const wickTop = chartData.priceToY(candle.high);
                            const wickBottom = chartData.priceToY(candle.low);
                            const isHovered = hoveredIndex === i;
                            const isLast = i === candles.length - 1;

                            return (
                                <g key={i}>
                                    <line
                                        x1={x + chartData.candleWidth / 2} y1={wickTop}
                                        x2={x + chartData.candleWidth / 2} y2={wickBottom}
                                        stroke={isGreen ? "#10b981" : "#f43f5e"}
                                        strokeWidth={isHovered ? 2 : 1.5} strokeOpacity={isHovered ? 1 : 0.7}
                                    />
                                    <rect
                                        x={x} y={bodyTop} width={chartData.candleWidth} height={bodyHeight} rx={2}
                                        fill={isGreen ? "url(#greenGrad)" : "url(#redGrad)"}
                                        filter={isHovered || isLast ? "url(#glow)" : undefined}
                                    />
                                    {isHovered && (
                                        <rect x={x - 2} y={bodyTop - 2} width={chartData.candleWidth + 4} height={bodyHeight + 4}
                                            rx={4} fill="none" stroke="white" strokeOpacity="0.4" strokeWidth="1.5" />
                                    )}
                                </g>
                            );
                        })}
                    </g>

                    {/* Volume */}
                    <g>
                        {candles.map((candle, i) => {
                            const x = chartData.padding.left + i * (chartData.candleWidth + chartData.gap);
                            const isGreen = candle.close >= candle.open;
                            const volumeY = dimensions.height - chartData.padding.bottom + 10;
                            const barHeight = chartData.volumeToHeight(candle.volume);
                            return (
                                <rect key={`v-${i}`} x={x} y={volumeY + chartData.volumeHeight - barHeight}
                                    width={chartData.candleWidth} height={barHeight} rx={2}
                                    fill={isGreen ? "url(#volGreen)" : "url(#volRed)"}
                                    opacity={hoveredIndex === i ? 1 : 0.7}
                                />
                            );
                        })}
                    </g>

                    {/* Price labels - Show as ranges */}
                    <g>
                        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                            const price = chartData.minPrice + (chartData.maxPrice - chartData.minPrice) * (1 - pct);
                            const y = chartData.padding.top + chartData.priceChartHeight * pct;
                            return (
                                <text key={i} x={dimensions.width - chartData.padding.right + 8} y={y + 4}
                                    className="fill-white/40 text-[10px] font-mono">
                                    {formatLkrCompact(price)}
                                </text>
                            );
                        })}
                    </g>

                    {/* Current price line - Shows Range */}
                    <g>
                        <line
                            x1={chartData.padding.left} y1={chartData.priceToY(chartData.lastCandle.close)}
                            x2={dimensions.width - chartData.padding.right} y2={chartData.priceToY(chartData.lastCandle.close)}
                            stroke={chartData.isUp ? "#10b981" : "#f43f5e"} strokeWidth="1" strokeDasharray="6 4" opacity="0.6"
                        />
                        <rect
                            x={dimensions.width - chartData.padding.right + 4} y={chartData.priceToY(chartData.lastCandle.close) - 12}
                            width={68} height={24} rx={6} fill={chartData.isUp ? "#10b981" : "#f43f5e"}
                        />
                        <text
                            x={dimensions.width - chartData.padding.right + 38} y={chartData.priceToY(chartData.lastCandle.close) + 4}
                            textAnchor="middle" className="fill-white text-[10px] font-bold">
                            {formatLkrCompact(chartData.lastCandle.close)}
                        </text>
                    </g>

                    {/* Crosshair */}
                    {hoveredIndex !== null && (
                        <line
                            x1={chartData.padding.left + hoveredIndex * (chartData.candleWidth + chartData.gap) + chartData.candleWidth / 2}
                            y1={chartData.padding.top}
                            x2={chartData.padding.left + hoveredIndex * (chartData.candleWidth + chartData.gap) + chartData.candleWidth / 2}
                            y2={dimensions.height - chartData.padding.bottom}
                            stroke="white" strokeOpacity="0.25" strokeDasharray="3 3"
                        />
                    )}
                </svg>
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center justify-between text-xs text-white/40">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-emerald-500" />
                        <span>Bullish</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-rose-500" />
                        <span>Bearish</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="h-0.5 w-5 rounded bg-gradient-to-r from-cyan-400 to-violet-400" />
                        <span>MA(10)</span>
                    </div>
                </div>
                <span className="text-white/30">Hover candles for range details</span>
            </div>
        </div>
    );
}

// ============================================================================
// ACTIVITY FEED - REDESIGNED ATTRACTIVE UI
// ============================================================================

function ActivityFeedSection({
    items,
    newItemId,
}: {
    items: FeedItem[];
    newItemId: string | null;
}) {
    return (
        <div className="space-y-3">
            {items.map((it, index) => {
                const s = typeStyles(it.type);
                const isNew = it.id === newItemId;
                const product = PRODUCTS.find(p => p.id === it.lot);

                return (
                    <div
                        key={it.id}
                        className={[
                            "group relative overflow-hidden rounded-2xl border-2 transition-all duration-300",
                            s.border,
                            isNew ? s.glow : "",
                            isNew ? "scale-[1.02]" : "hover:scale-[1.01]",
                            "bg-[#0a0f1a]",
                        ].join(" ")}
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        {/* Background gradient */}
                        <div className={`absolute inset-0 bg-gradient-to-r ${s.bg} to-transparent opacity-50`} />

                        {/* Animated shimmer on hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        </div>

                        <div className="relative flex items-center gap-4 px-5 py-4">
                            {/* Icon with gradient background */}
                            <div className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}>
                                <div className="text-white">
                                    {s.icon}
                                </div>
                                {isNew && (
                                    <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-white animate-ping" />
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    {it.user && (
                                        <span className="font-bold text-white">{it.user}</span>
                                    )}
                                    <span className="text-white/70">{it.message}</span>
                                    {it.lot && product && (
                                        <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${s.bg} ${s.text}`}>
                                            {product.name}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 mt-1.5 text-xs text-white/40">
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="h-3 w-3" />
                                        <span>{formatAgo(it.ts)}</span>
                                    </div>
                                    {it.lot && (
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-white/30">•</span>
                                            <span>{it.lot}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Amount badge */}
                            {it.amount && (
                                <div className="shrink-0 text-right">
                                    <div className="text-[10px] uppercase tracking-wider text-white/40 mb-0.5">Bid Range</div>
                                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${s.bg} border ${s.border}`}>
                                        <ArrowUpRight className={`h-3.5 w-3.5 ${s.text}`} />
                                        <span className={`text-sm font-bold ${s.text}`}>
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
}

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
    const [activeTab, setActiveTab] = useState<TabType>("chart");
    const [selectedProductId, setSelectedProductId] = useState(PRODUCTS[0].id);

    const selectedProduct = useMemo(
        () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0],
        [selectedProductId]
    );

    const [items, setItems] = useState<FeedItem[]>(() => {
        const now = Date.now();
        return Array.from({ length: clamp(maxItems, 3, 10) }).map((_, i) => {
            const seed = hashSeed(`init-${i}-${now}`);
            const e = buildMockEvent(seed, basePrice);
            return { id: `init-${i}`, ...e, ts: now - (i + 1) * 5500 };
        });
    });

    const [newItemId, setNewItemId] = useState<string | null>(null);
    const [, force] = useState(0);

    useEffect(() => {
        const id = window.setInterval(() => force((v) => v + 1), 1000);
        return () => window.clearInterval(id);
    }, []);

    useEffect(() => {
        const id = window.setInterval(() => {
            seedRef.current += 1;
            const seed = hashSeed(`tick-${seedRef.current}-${Date.now()}`);
            const e = buildMockEvent(seed, basePrice);
            const newId = `t-${Date.now()}-${seedRef.current}`;

            setItems((prev) => [
                { id: newId, ...e, ts: Date.now() },
                ...prev,
            ].slice(0, maxItems));

            setNewItemId(newId);
            setTimeout(() => setNewItemId(null), 600);
        }, intervalMs);

        return () => window.clearInterval(id);
    }, [intervalMs, maxItems, basePrice]);

    const tabs = [
        { id: "chart" as TabType, label: "Price Chart", icon: <BarChart3 className="h-4 w-4" /> },
        { id: "activity" as TabType, label: "Live Activity", icon: <Activity className="h-4 w-4" /> },
    ];

    return (
        <section
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0a0f1a] to-[#060912]"
            aria-label="Bidding analytics"
        >
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-emerald-500/[0.05] blur-[180px]" />
                <div className="absolute -right-40 top-20 h-[600px] w-[600px] rounded-full bg-cyan-500/[0.05] blur-[180px]" />
                <div className="absolute -bottom-40 left-1/4 h-[600px] w-[600px] rounded-full bg-violet-500/[0.03] blur-[180px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
            </div>

            {/* Header */}
            <div className="relative border-b border-white/10 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 mb-4">
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            </span>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Live Analytics</span>
                        </div>

                        <h2 className="text-2xl font-black tracking-tight text-white">{title}</h2>
                        <p className="mt-1 text-sm text-white/50">{subtitle}</p>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex items-center gap-4">
                        <div className="text-center px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-white/50 mb-1">
                                <Award className="h-3.5 w-3.5" />
                                Active Lots
                            </div>
                            <div className="text-xl font-bold text-white">{PRODUCTS.length}</div>
                        </div>
                        <div className="text-center px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400/70 mb-1">
                                <Users className="h-3.5 w-3.5" />
                                Live Bidders
                            </div>
                            <div className="text-xl font-bold text-emerald-400">142</div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mt-6 flex items-center gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={[
                                "flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200",
                                activeTab === tab.id
                                    ? "bg-emerald-500/15 text-emerald-400 border-2 border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                                    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/70 border-2 border-transparent",
                            ].join(" ")}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Body */}
            <div className="relative p-6">
                {activeTab === "chart" && (
                    <div className="space-y-6 animate-[fadeIn_250ms_ease-out]">
                        {/* Product Dropdown */}
                        <ProductDropdown
                            selectedId={selectedProductId}
                            onSelect={setSelectedProductId}
                        />

                        {/* Info Cards */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="rounded-2xl border border-white/10 bg-[#0c1220] p-4">
                                <div className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                    <Target className="h-4 w-4 text-emerald-400" />
                                    Estimated Range
                                </div>
                                <div className="text-2xl font-black text-emerald-400">{selectedProduct.range}</div>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-[#0c1220] p-4">
                                <div className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                    <TrendingUp className="h-4 w-4 text-cyan-400" />
                                    Bid Trend
                                </div>
                                <div className="text-2xl font-black text-cyan-400">+12.4%</div>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-[#0c1220] p-4">
                                <div className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                    <Zap className="h-4 w-4 text-amber-400" />
                                    Activity Level
                                </div>
                                <div className="text-2xl font-black text-amber-400">High</div>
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
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30">
                                    <Sparkles className="h-5 w-5 text-violet-400" />
                                </div>
                                <div>
                                    <div className="text-base font-bold text-white">Recent Activity</div>
                                    <div className="text-xs text-white/50">All auction events in real-time</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                                <Timer className="h-4 w-4 text-white/40" />
                                <span className="text-xs text-white/50">Updates every ~{Math.round(intervalMs / 1000)}s</span>
                            </div>
                        </div>

                        <ActivityFeedSection items={items} newItemId={newItemId} />

                        {/* Footer */}
                        <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0c1220] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    {[...Array(3)].map((_, i) => (
                                        <span key={i} className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                                    ))}
                                </div>
                                <span className="text-sm text-white/40">Live feed active</span>
                            </div>
                            <span className="text-xs text-white/30">Demo mode • Connect WebSocket for production</span>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes dropdownIn {
                    from { opacity: 0; transform: translateY(-10px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </section>
    );
}
