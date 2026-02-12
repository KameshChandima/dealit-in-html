"use client";

import { useEffect, useMemo, useState } from "react";
import { Timer, Clock, AlertTriangle, CheckCircle2, Flame } from "lucide-react";

type Size = "sm" | "md" | "lg";
type Variant = "default" | "card" | "minimal" | "badge";

export default function LiveCountdown({
    endAt,
    size = "md",
    variant = "default",
    showIcon = true,
    showStatus = true,
    showLabel = false,
    label = "Ends in",
    className = "",
}: {
    endAt?: string | number | Date;
    size?: Size;
    variant?: Variant;
    showIcon?: boolean;
    showStatus?: boolean;
    showLabel?: boolean;
    label?: string;
    className?: string;
}) {
    const endMs = useMemo(() => {
        if (!endAt) return null;
        const d = endAt instanceof Date ? endAt : new Date(endAt);
        const t = d.getTime();
        return Number.isFinite(t) ? t : null;
    }, [endAt]);

    const [mounted, setMounted] = useState(false);
    const [now, setNow] = useState(0);

    useEffect(() => {
        const tick = window.setTimeout(() => {
            setMounted(true);
            if (!endMs) return;
            setNow(Date.now());
        }, 0);
        if (!endMs) return () => window.clearTimeout(tick);
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.clearInterval(id);
            window.clearTimeout(tick);
        };
    }, [endMs]);

    if (!mounted || !endMs) return null;

    const left = Math.max(0, endMs - now);
    const ended = left <= 0;

    const seconds = Math.floor(left / 1000);
    const days = Math.floor(seconds / 86400);
    const hh = Math.floor((seconds % 86400) / 3600);
    const mm = Math.floor((seconds % 3600) / 60);
    const ss = seconds % 60;
    const pad = (x: number) => String(x).padStart(2, "0");

    // Time display based on duration
    let timeText: string;
    let timeSegments: { value: string; label: string }[] = [];

    if (days > 0) {
        timeText = `${days}d ${hh}h ${pad(mm)}m`;
        timeSegments = [
            { value: String(days), label: "days" },
            { value: pad(hh), label: "hrs" },
            { value: pad(mm), label: "min" },
        ];
    } else if (hh > 0) {
        timeText = `${hh}:${pad(mm)}:${pad(ss)}`;
        timeSegments = [
            { value: pad(hh), label: "hrs" },
            { value: pad(mm), label: "min" },
            { value: pad(ss), label: "sec" },
        ];
    } else {
        timeText = `${mm}:${pad(ss)}`;
        timeSegments = [
            { value: pad(mm), label: "min" },
            { value: pad(ss), label: "sec" },
        ];
    }

    // Urgency levels
    const critical = left <= 60 * 1000; // <= 1 min
    const danger = left <= 2 * 60 * 1000; // <= 2 min
    const warn = left <= 10 * 60 * 1000; // <= 10 min
    const soon = left <= 30 * 60 * 1000; // <= 30 min

    // Status info
    const status = ended
        ? { text: "Ended", icon: <CheckCircle2 className="h-4 w-4" /> }
        : critical
            ? { text: "Final seconds!", icon: <Flame className="h-4 w-4" /> }
            : danger
                ? { text: "Ending now!", icon: <AlertTriangle className="h-4 w-4" /> }
                : warn
                    ? { text: "Ending soon", icon: <Timer className="h-4 w-4" /> }
                    : { text: "Live", icon: <Clock className="h-4 w-4" /> };

    // Colors based on urgency
    const colors = ended
        ? {
            bg: "bg-white/5",
            border: "border-white/10",
            text: "text-white/50",
            gradient: "from-white/10 to-white/5",
            dot: "bg-white/40",
            glow: "",
        }
        : critical
            ? {
                bg: "bg-rose-500/15",
                border: "border-rose-500/40",
                text: "text-rose-400",
                gradient: "from-rose-500/20 to-orange-500/10",
                dot: "bg-rose-400",
                glow: "shadow-[0_0_30px_rgba(244,63,94,0.3)]",
            }
            : danger
                ? {
                    bg: "bg-rose-500/10",
                    border: "border-rose-500/30",
                    text: "text-rose-400",
                    gradient: "from-rose-500/15 to-orange-500/5",
                    dot: "bg-rose-400",
                    glow: "shadow-[0_0_20px_rgba(244,63,94,0.2)]",
                }
                : warn
                    ? {
                        bg: "bg-amber-500/10",
                        border: "border-amber-500/30",
                        text: "text-amber-400",
                        gradient: "from-amber-500/15 to-orange-500/5",
                        dot: "bg-amber-400",
                        glow: "",
                    }
                    : soon
                        ? {
                            bg: "bg-cyan-500/10",
                            border: "border-cyan-500/30",
                            text: "text-cyan-400",
                            gradient: "from-cyan-500/15 to-blue-500/5",
                            dot: "bg-cyan-400",
                            glow: "",
                        }
                        : {
                            bg: "bg-emerald-500/10",
                            border: "border-emerald-500/30",
                            text: "text-emerald-400",
                            gradient: "from-emerald-500/15 to-cyan-500/5",
                            dot: "bg-emerald-400",
                            glow: "",
                        };

    // Size classes
    const sizeClasses = {
        sm: {
            wrapper: "px-3 py-2 rounded-xl gap-2",
            time: "text-sm font-bold",
            status: "text-[10px]",
            icon: "h-4 w-4",
            segment: "px-2 py-1",
            segmentValue: "text-sm font-bold",
            segmentLabel: "text-[8px]",
        },
        md: {
            wrapper: "px-4 py-3 rounded-xl gap-3",
            time: "text-base font-bold",
            status: "text-xs",
            icon: "h-5 w-5",
            segment: "px-3 py-2",
            segmentValue: "text-lg font-black",
            segmentLabel: "text-[9px]",
        },
        lg: {
            wrapper: "px-5 py-4 rounded-2xl gap-4",
            time: "text-xl font-black",
            status: "text-sm",
            icon: "h-6 w-6",
            segment: "px-4 py-3",
            segmentValue: "text-2xl font-black",
            segmentLabel: "text-[10px]",
        },
    }[size];

    // Render based on variant
    if (variant === "card") {
        return (
            <div
                className={`relative overflow-hidden rounded-2xl border-2 ${colors.border} bg-gradient-to-r ${colors.gradient} ${colors.glow} ${className}`}
            >
                {/* Background pulse for critical */}
                {critical && !ended && (
                    <div className="absolute inset-0 animate-pulse bg-rose-500/10" />
                )}

                <div className="relative p-4">
                    {/* Label */}
                    {showLabel && (
                        <div className="mb-3 flex items-center gap-2">
                            {status.icon}
                            <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                                {label}
                            </span>
                        </div>
                    )}

                    {/* Time segments */}
                    <div className="flex items-center gap-2">
                        {timeSegments.map((seg, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className={`rounded-xl bg-white/10 text-center ${sizeClasses.segment}`}>
                                    <div className={`${sizeClasses.segmentValue} ${colors.text}`}>
                                        {seg.value}
                                    </div>
                                    <div className={`${sizeClasses.segmentLabel} uppercase tracking-wider text-white/40`}>
                                        {seg.label}
                                    </div>
                                </div>
                                {i < timeSegments.length - 1 && (
                                    <span className={`${sizeClasses.segmentValue} ${colors.text}`}>:</span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Status */}
                    {showStatus && (
                        <div className={`mt-3 flex items-center gap-2 ${colors.text}`}>
                            <span className="relative flex h-2 w-2">
                                <span className={`absolute inline-flex h-full w-full rounded-full ${colors.dot} ${!ended ? "animate-ping" : ""} opacity-75`} />
                                <span className={`relative inline-flex h-2 w-2 rounded-full ${colors.dot}`} />
                            </span>
                            <span className={sizeClasses.status}>{status.text}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (variant === "minimal") {
        return (
            <div className={`flex items-center gap-2 ${colors.text} ${className}`}>
                {showIcon && <Timer className={sizeClasses.icon} />}
                <span className={sizeClasses.time}>{ended ? "Ended" : timeText}</span>
            </div>
        );
    }

    if (variant === "badge") {
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full ${colors.bg} border ${colors.border} px-3 py-1.5 ${colors.text} ${className}`}
            >
                <span className="relative flex h-1.5 w-1.5">
                    <span className={`absolute inline-flex h-full w-full rounded-full ${colors.dot} ${!ended ? "animate-ping" : ""} opacity-75`} />
                    <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${colors.dot}`} />
                </span>
                <span className="text-xs font-bold">{ended ? "Ended" : timeText}</span>
            </span>
        );
    }

    // Default variant
    return (
        <div
            className={`inline-flex items-center border-2 backdrop-blur-sm ${sizeClasses.wrapper} ${colors.bg} ${colors.border} ${colors.glow} ${className}`}
            aria-label="Auction countdown"
            title={ended ? "Ended" : `Ends in ${timeText}`}
        >
            {/* Live dot */}
            <span className="relative flex h-2.5 w-2.5">
                <span className={`absolute inline-flex h-full w-full rounded-full ${colors.dot} ${!ended ? "animate-ping" : ""} opacity-60`} />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${colors.dot}`} />
            </span>

            {/* Icon */}
            {showIcon && (
                <span className={colors.text}>
                    {critical && !ended ? (
                        <Flame className={`${sizeClasses.icon} animate-pulse`} />
                    ) : (
                        <Timer className={sizeClasses.icon} />
                    )}
                </span>
            )}

            {/* Time display */}
            <div className="leading-tight">
                <div className={`${sizeClasses.time} tracking-tight ${colors.text}`}>
                    {ended ? "Ended" : timeText}
                </div>
                {showStatus && (
                    <div className={`${sizeClasses.status} text-white/50`}>
                        {status.text}
                    </div>
                )}
            </div>
        </div>
    );
}

// Export a specialized version for auction cards
export function AuctionCountdown({
    endAt,
    className = "",
}: {
    endAt?: string | number | Date;
    className?: string;
}) {
    return (
        <LiveCountdown
            endAt={endAt}
            size="sm"
            variant="badge"
            showIcon={false}
            showStatus={false}
            className={className}
        />
    );
}

// Export a large version for hero sections
export function HeroCountdown({
    endAt,
    label = "Auction ends in",
    className = "",
}: {
    endAt?: string | number | Date;
    label?: string;
    className?: string;
}) {
    return (
        <LiveCountdown
            endAt={endAt}
            size="lg"
            variant="card"
            showLabel={true}
            label={label}
            className={className}
        />
    );
}
