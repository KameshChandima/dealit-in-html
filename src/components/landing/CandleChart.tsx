"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
    TrendingUp,
    TrendingDown,
    Activity,
    BarChart3,
    Clock,
    Zap,
} from "lucide-react";

type Candle = {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

type TimeFrame = "1m" | "5m" | "15m" | "1h" | "4h";

function formatLkr(n: number, compact = false) {
    if (compact) {
        if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
        if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
        return n.toFixed(0);
    }
    return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

function formatTime(ts: number, frame: TimeFrame) {
    const d = new Date(ts);
    if (frame === "1m" || frame === "5m" || frame === "15m") {
        return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function generateCandles(basePrice: number, count: number, volatility = 0.015): Candle[] {
    const candles: Candle[] = [];
    let price = basePrice * (0.92 + Math.random() * 0.08);
    const now = Date.now();

    for (let i = count - 1; i >= 0; i--) {
        const change = (Math.random() - 0.48) * volatility * price;
        const open = price;
        const close = price + change;
        const highExtra = Math.random() * volatility * 0.5 * price;
        const lowExtra = Math.random() * volatility * 0.5 * price;
        const high = Math.max(open, close) + highExtra;
        const low = Math.min(open, close) - lowExtra;
        const volume = 50000 + Math.random() * 200000;

        candles.push({
            time: now - i * 60000 * 5,
            open,
            high,
            low,
            close,
            volume,
        });

        price = close;
    }

    return candles;
}

export default function CandleChart({
    basePrice = 2_850_000,
    title = "Price Action",
    height = 320,
    showVolume = true,
    animated = true,
}: {
    basePrice?: number;
    title?: string;
    height?: number;
    showVolume?: boolean;
    animated?: boolean;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);
    const [candles, setCandles] = useState<Candle[]>([]);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [timeFrame, setTimeFrame] = useState<TimeFrame>("5m");
    const [dimensions, setDimensions] = useState({ width: 600, height });

    useEffect(() => {
        const tick = window.setTimeout(() => {
            setMounted(true);
            setCandles(generateCandles(basePrice, 40));
        }, 0);
        return () => window.clearTimeout(tick);
    }, [basePrice]);

    // Handle resize
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setDimensions({
                    width: entry.contentRect.width,
                    height,
                });
            }
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, [height]);

    // Auto-update candles
    useEffect(() => {
        if (!mounted) return;
        const interval = setInterval(() => {
            setCandles((prev) => {
                if (prev.length === 0) return prev;
                const lastCandle = prev[prev.length - 1];
                const change = (Math.random() - 0.48) * 0.012 * lastCandle.close;
                const newClose = lastCandle.close + change;
                const newCandle: Candle = {
                    time: Date.now(),
                    open: lastCandle.close,
                    close: newClose,
                    high: Math.max(lastCandle.close, newClose) + Math.random() * 0.005 * newClose,
                    low: Math.min(lastCandle.close, newClose) - Math.random() * 0.005 * newClose,
                    volume: 50000 + Math.random() * 200000,
                };
                return [...prev.slice(1), newCandle];
            });
        }, 3000);

        return () => clearInterval(interval);
    }, [mounted]);

    // Calculate chart metrics
    const chartData = useMemo(() => {
        if (candles.length === 0) return null;
        const padding = { top: 20, right: 80, bottom: showVolume ? 80 : 40, left: 16 };
        const chartWidth = dimensions.width - padding.left - padding.right;
        const priceChartHeight = showVolume
            ? dimensions.height - padding.top - padding.bottom - 60
            : dimensions.height - padding.top - padding.bottom;
        const volumeHeight = 50;

        const prices = candles.flatMap((c) => [c.high, c.low]);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const priceRange = maxPrice - minPrice || 1;
        const pricePadding = priceRange * 0.1;

        const maxVolume = Math.max(...candles.map((c) => c.volume));

        const candleWidth = Math.max(4, (chartWidth / candles.length) * 0.7);
        const gap = (chartWidth - candleWidth * candles.length) / (candles.length - 1);

        const priceToY = (price: number) => {
            return (
                padding.top +
                priceChartHeight -
                ((price - minPrice + pricePadding) / (priceRange + 2 * pricePadding)) *
                priceChartHeight
            );
        };

        const volumeToHeight = (vol: number) => {
            return (vol / maxVolume) * volumeHeight;
        };

        // Current stats
        const lastCandle = candles[candles.length - 1];
        const firstCandle = candles[0];
        const priceChange = lastCandle.close - firstCandle.open;
        const priceChangePercent = (priceChange / firstCandle.open) * 100;
        const isUp = priceChange >= 0;

        // Moving average (simple 10-period)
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
    }, [candles, dimensions, showVolume]);

    const handleMouseMove = useCallback(
        (e: React.MouseEvent<SVGSVGElement>) => {
            if (!chartData) {
                setHoveredIndex(null);
                return;
            }
            const svg = e.currentTarget;
            const rect = svg.getBoundingClientRect();
            const x = e.clientX - rect.left - chartData.padding.left;
            const candleFullWidth = chartData.candleWidth + chartData.gap;
            const index = Math.floor(x / candleFullWidth);
            if (index >= 0 && index < candles.length) {
                setHoveredIndex(index);
            } else {
                setHoveredIndex(null);
            }
        },
        [chartData, candles.length]
    );

    if (!mounted || !chartData) {
        return (
            <div
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0b1220]"
                style={{ height }}
            />
        );
    }

    const hoveredCandle = hoveredIndex !== null ? candles[hoveredIndex] : null;

    const timeFrames: TimeFrame[] = ["1m", "5m", "15m", "1h", "4h"];

    return (
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent backdrop-blur-2xl">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
                <div className="absolute -right-40 -bottom-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[120px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:24px_24px]" />
            </div>

            {/* Header */}
            <div className="relative border-b border-white/[0.06] px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20">
                                <BarChart3 className="h-5 w-5 text-cyan-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-white">{title}</h3>
                                <div className="flex items-center gap-2 text-xs text-white/50">
                                    <Activity className="h-3 w-3" />
                                    <span>Live market simulation</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Price display */}
                    <div className="text-right">
                        <div className="text-2xl font-black text-white">
                            {formatLkr(chartData.lastCandle.close)}
                        </div>
                        <div
                            className={`flex items-center justify-end gap-1 text-sm font-bold ${chartData.isUp ? "text-emerald-400" : "text-rose-400"
                                }`}
                        >
                            {chartData.isUp ? (
                                <TrendingUp className="h-4 w-4" />
                            ) : (
                                <TrendingDown className="h-4 w-4" />
                            )}
                            <span>
                                {chartData.isUp ? "+" : ""}
                                {chartData.priceChangePercent.toFixed(2)}%
                            </span>
                            <span className="text-white/40">
                                ({chartData.isUp ? "+" : ""}
                                {formatLkr(chartData.priceChange, true)})
                            </span>
                        </div>
                    </div>
                </div>

                {/* Time frame selector */}
                <div className="mt-4 flex items-center gap-2">
                    {timeFrames.map((tf) => (
                        <button
                            key={tf}
                            onClick={() => setTimeFrame(tf)}
                            className={[
                                "rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                                timeFrame === tf
                                    ? "bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                                    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/70",
                            ].join(" ")}
                        >
                            {tf}
                        </button>
                    ))}
                    <div className="ml-auto flex items-center gap-2 text-xs text-white/40">
                        <Clock className="h-3 w-3" />
                        <span>Auto-refresh</span>
                        <Zap className="h-3 w-3 text-amber-400 animate-pulse" />
                    </div>
                </div>
            </div>

            {/* Chart area */}
            <div ref={containerRef} className="relative px-2 py-4">
                {/* Tooltip */}
                {hoveredCandle && (
                    <div className="absolute left-4 top-4 z-20 rounded-xl border border-white/10 bg-black/80 px-4 py-3 backdrop-blur-xl">
                        <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
                            <div className="text-white/50">Open</div>
                            <div className="text-right font-mono text-white">
                                {formatLkr(hoveredCandle.open, true)}
                            </div>
                            <div className="text-white/50">High</div>
                            <div className="text-right font-mono text-emerald-400">
                                {formatLkr(hoveredCandle.high, true)}
                            </div>
                            <div className="text-white/50">Low</div>
                            <div className="text-right font-mono text-rose-400">
                                {formatLkr(hoveredCandle.low, true)}
                            </div>
                            <div className="text-white/50">Close</div>
                            <div className="text-right font-mono text-white">
                                {formatLkr(hoveredCandle.close, true)}
                            </div>
                            <div className="text-white/50">Volume</div>
                            <div className="text-right font-mono text-cyan-400">
                                {formatLkr(hoveredCandle.volume, true)}
                            </div>
                        </div>
                        <div className="mt-2 border-t border-white/10 pt-2 text-center text-[10px] text-white/40">
                            {formatTime(hoveredCandle.time, timeFrame)}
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
                        {/* Gradients */}
                        <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
                            <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
                        </linearGradient>
                        <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="1" />
                            <stop offset="100%" stopColor="#e11d48" stopOpacity="0.8" />
                        </linearGradient>
                        <linearGradient id="volumeGreen" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
                        </linearGradient>
                        <linearGradient id="volumeRed" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
                        </linearGradient>
                        <linearGradient id="maGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
                            <stop offset="20%" stopColor="#06b6d4" stopOpacity="0.8" />
                            <stop offset="80%" stopColor="#8b5cf6" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                        </linearGradient>

                        {/* Glow filters */}
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Grid lines */}
                    <g className="opacity-30">
                        {[...Array(5)].map((_, i) => {
                            const y =
                                chartData.padding.top +
                                (i * chartData.priceChartHeight) / 4;
                            return (
                                <line
                                    key={`h-${i}`}
                                    x1={chartData.padding.left}
                                    y1={y}
                                    x2={dimensions.width - chartData.padding.right}
                                    y2={y}
                                    stroke="white"
                                    strokeOpacity="0.1"
                                    strokeDasharray="4 4"
                                />
                            );
                        })}
                    </g>

                    {/* Moving Average Line */}
                    {chartData.maData.length > 1 && (
                        <path
                            d={`M ${chartData.maData.map((p) => `${p.x},${p.y}`).join(" L ")}`}
                            fill="none"
                            stroke="url(#maGradient)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            filter="url(#glow)"
                            className={animated ? "animate-draw" : ""}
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
                                Math.max(candle.open, candle.close)
                            );
                            const bodyBottom = chartData.priceToY(
                                Math.min(candle.open, candle.close)
                            );
                            const bodyHeight = Math.max(1, bodyBottom - bodyTop);
                            const wickTop = chartData.priceToY(candle.high);
                            const wickBottom = chartData.priceToY(candle.low);
                            const isHovered = hoveredIndex === i;
                            const isLast = i === candles.length - 1;

                            return (
                                <g
                                    key={i}
                                    className={[
                                        "transition-all duration-150",
                                        isHovered ? "opacity-100" : "opacity-90",
                                    ].join(" ")}
                                    style={{
                                        transform: isHovered ? "scale(1.05)" : "scale(1)",
                                        transformOrigin: `${x + chartData.candleWidth / 2}px ${bodyTop + bodyHeight / 2}px`,
                                    }}
                                >
                                    {/* Wick */}
                                    <line
                                        x1={x + chartData.candleWidth / 2}
                                        y1={wickTop}
                                        x2={x + chartData.candleWidth / 2}
                                        y2={wickBottom}
                                        stroke={isGreen ? "#10b981" : "#f43f5e"}
                                        strokeWidth={isHovered ? 2 : 1}
                                        strokeOpacity={isHovered ? 1 : 0.7}
                                    />

                                    {/* Body */}
                                    <rect
                                        x={x}
                                        y={bodyTop}
                                        width={chartData.candleWidth}
                                        height={bodyHeight}
                                        rx={2}
                                        fill={isGreen ? "url(#greenGradient)" : "url(#redGradient)"}
                                        filter={isHovered || isLast ? "url(#glow)" : undefined}
                                        className={animated && isLast ? "animate-pulse" : ""}
                                    />

                                    {/* Highlight on hover */}
                                    {isHovered && (
                                        <rect
                                            x={x - 2}
                                            y={bodyTop - 2}
                                            width={chartData.candleWidth + 4}
                                            height={bodyHeight + 4}
                                            rx={3}
                                            fill="none"
                                            stroke="white"
                                            strokeOpacity="0.3"
                                            strokeWidth="1"
                                        />
                                    )}
                                </g>
                            );
                        })}
                    </g>

                    {/* Volume bars */}
                    {showVolume && (
                        <g>
                            {candles.map((candle, i) => {
                                const x =
                                    chartData.padding.left +
                                    i * (chartData.candleWidth + chartData.gap);
                                const isGreen = candle.close >= candle.open;
                                const volumeY =
                                    dimensions.height -
                                    chartData.padding.bottom +
                                    10;
                                const barHeight = chartData.volumeToHeight(candle.volume);

                                return (
                                    <rect
                                        key={`vol-${i}`}
                                        x={x}
                                        y={volumeY + chartData.volumeHeight - barHeight}
                                        width={chartData.candleWidth}
                                        height={barHeight}
                                        rx={1}
                                        fill={isGreen ? "url(#volumeGreen)" : "url(#volumeRed)"}
                                        className="transition-all duration-150"
                                        opacity={hoveredIndex === i ? 1 : 0.6}
                                    />
                                );
                            })}
                        </g>
                    )}

                    {/* Price axis labels */}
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
                                    {formatLkr(price, true)}
                                </text>
                            );
                        })}
                    </g>

                    {/* Current price line */}
                    <g>
                        <line
                            x1={chartData.padding.left}
                            y1={chartData.priceToY(chartData.lastCandle.close)}
                            x2={dimensions.width - chartData.padding.right}
                            y2={chartData.priceToY(chartData.lastCandle.close)}
                            stroke={chartData.isUp ? "#10b981" : "#f43f5e"}
                            strokeWidth="1"
                            strokeDasharray="4 2"
                            opacity="0.5"
                        />
                        <rect
                            x={dimensions.width - chartData.padding.right}
                            y={chartData.priceToY(chartData.lastCandle.close) - 10}
                            width={70}
                            height={20}
                            rx={4}
                            fill={chartData.isUp ? "#10b981" : "#f43f5e"}
                        />
                        <text
                            x={dimensions.width - chartData.padding.right + 35}
                            y={chartData.priceToY(chartData.lastCandle.close) + 4}
                            textAnchor="middle"
                            className="fill-white text-[10px] font-bold"
                        >
                            {formatLkr(chartData.lastCandle.close, true)}
                        </text>
                    </g>

                    {/* Crosshair on hover */}
                    {hoveredIndex !== null && (
                        <g>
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
                                strokeOpacity="0.2"
                                strokeDasharray="2 2"
                            />
                        </g>
                    )}
                </svg>
            </div>

            {/* Footer stats */}
            <div className="relative border-t border-white/[0.06] px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            <span className="text-white/50">Bullish</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-rose-400" />
                            <span className="text-white/50">Bearish</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-0.5 w-4 rounded bg-gradient-to-r from-cyan-400 to-violet-400" />
                            <span className="text-white/50">MA(10)</span>
                        </div>
                    </div>
                    <div className="text-white/30">
                        Hover over candles for OHLCV data
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @keyframes draw {
                    from {
                        stroke-dashoffset: 1000;
                    }
                    to {
                        stroke-dashoffset: 0;
                    }
                }
                .animate-draw {
                    stroke-dasharray: 1000;
                    animation: draw 2s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
