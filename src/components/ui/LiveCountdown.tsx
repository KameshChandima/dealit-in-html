"use client";

import { useEffect, useMemo, useState } from "react";
import { Timer } from "lucide-react";

type Size = "sm" | "md";

export default function LiveCountdown({
    endAt,
    size = "md",
    showIcon = true,
    showStatus = true,
}: {
    endAt?: string | number | Date;
    size?: Size;
    showIcon?: boolean;
    showStatus?: boolean;
}) {
    const endMs = useMemo(() => {
        if (!endAt) return null;
        const d = endAt instanceof Date ? endAt : new Date(endAt);
        const t = d.getTime();
        return Number.isFinite(t) ? t : null;
    }, [endAt]);

    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!endMs) return;
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, [endMs]);

    // if no endAt -> show nothing (prevents “Ended” bug)
    if (!endMs) return null;

    const left = Math.max(0, endMs - now);
    const ended = left <= 0;

    const seconds = Math.floor(left / 1000);
    const hh = Math.floor(seconds / 3600);
    const mm = Math.floor((seconds % 3600) / 60);
    const ss = seconds % 60;
    const pad = (x: number) => String(x).padStart(2, "0");
    const timeText = hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${mm}:${pad(ss)}`;

    // urgency colors
    const danger = left <= 2 * 60 * 1000; // <= 2 min
    const warn = left <= 10 * 60 * 1000; // <= 10 min

    const tone = ended
        ? "border-white/10 bg-white/5 text-white/65"
        : danger
            ? "border-rose-400/35 bg-rose-400/10 text-rose-100"
            : warn
                ? "border-amber-400/35 bg-amber-400/10 text-amber-100"
                : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100";

    const dot = ended
        ? "bg-white/40"
        : danger
            ? "bg-rose-300"
            : warn
                ? "bg-amber-300"
                : "bg-emerald-300";

    const s = size === "sm";
    const wrap = s ? "rounded-2xl px-3 py-2" : "rounded-2xl px-3.5 py-2.5";
    const t1 = s ? "text-[12px]" : "text-[13px]";
    const t2 = s ? "text-[10px]" : "text-[11px]";
    const iconSize = s ? "h-4 w-4" : "h-[18px] w-[18px]";

    return (
        <div
            className={[
                "inline-flex items-center gap-2 border backdrop-blur",
                wrap,
                tone,
            ].join(" ")}
            aria-label="Auction countdown"
            title={ended ? "Ended" : `Ends in ${timeText}`}
        >
            <span className="relative flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full ${dot} opacity-60 animate-ping`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
            </span>

            {showIcon ? <Timer className={iconSize} /> : null}

            <div className="leading-tight">
                <div className={`${t1} font-extrabold tracking-tight`}>
                    {ended ? "Ended" : timeText}
                </div>
                {showStatus ? (
                    <div className={`${t2} opacity-75`}>{ended ? "Closed" : "Live"}</div>
                ) : null}
            </div>
        </div>
    );
}
