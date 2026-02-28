"use client";

import { ChevronDown, Check, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type ComboOption = { value: string; label: string };

export default function Combobox({
    label,
    value,
    options,
    onChangeAction,
    placeholder = "Select...",
    className = "",
}: {
    label?: string;
    value: string;
    options: ComboOption[];
    onChangeAction: (value: string) => void;
    placeholder?: string;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState("");
    const wrapRef = useRef<HTMLDivElement | null>(null);

    const close = useCallback(() => {
        setOpen(false);
        setQ("");
    }, []);

    const selected = useMemo(
        () => options.find((o) => o.value === value)?.label ?? "",
        [options, value]
    );

    const filtered = useMemo(() => {
        const qq = q.trim().toLowerCase();
        if (!qq) return options;
        return options.filter((o) => o.label.toLowerCase().includes(qq));
    }, [options, q]);

    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (!wrapRef.current) return;
            if (!wrapRef.current.contains(e.target as Node)) close();
        };
        window.addEventListener("mousedown", onDown);
        return () => window.removeEventListener("mousedown", onDown);
    }, [close]);

    return (
        <div ref={wrapRef} className={`relative ${className}`}>
            {label ? (
                <div className="mb-1 text-[11px] font-semibold tracking-wide text-white/55">
                    {label}
                </div>
            ) : null}

            <button
                type="button"
                onClick={() =>
                    setOpen((s) => {
                        const next = !s;
                        if (!next) setQ("");
                        return next;
                    })
                }
                className={[
                    "flex h-11 w-full items-center justify-between gap-3 rounded-2xl border",
                    "border-white/10 bg-white/[0.04] px-4 text-left",
                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
                    "transition hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-emerald-400/25",
                ].join(" ")}
                aria-expanded={open}
            >
                <span className={selected ? "text-sm text-white/85" : "text-sm text-white/45"}>
                    {selected || placeholder}
                </span>
                <ChevronDown className={`h-4 w-4 text-white/55 transition ${open ? "rotate-180" : ""}`} />
            </button>

            {open ? (
                <div
                    className={[
                        "absolute right-0 z-50 mt-2 w-[280px] overflow-hidden rounded-2xl border border-white/10",
                        "bg-[#070A12]/95 shadow-[0_30px_120px_rgba(0,0,0,0.65)] backdrop-blur-2xl",
                    ].join(" ")}
                >
                    <div className="border-b border-white/10 p-3">
                        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
                            <Search className="h-4 w-4 text-white/55" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Type to search..."
                                className="w-full bg-transparent text-sm text-white/80 placeholder:text-white/40 outline-none"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="max-h-[260px] overflow-auto p-2">
                        {filtered.length === 0 ? (
                            <div className="px-3 py-3 text-sm text-white/55">No matches</div>
                        ) : (
                            filtered.map((o) => {
                                const active = o.value === value;
                                return (
                                    <button
                                        key={o.value}
                                        type="button"
                                        onClick={() => {
                                            onChangeAction(o.value);
                                            close();
                                        }}
                                        className={[
                                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                                            active ? "bg-emerald-400/12 text-white" : "text-white/80 hover:bg-white/[0.05]",
                                        ].join(" ")}
                                    >
                                        <span className="truncate">{o.label}</span>
                                        {active ? <Check className="h-4 w-4 text-emerald-300" /> : null}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
