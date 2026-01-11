"use client";

import { useEffect, useRef } from "react";

type Props = {
    /** Optional: glow reacts within this element (recommended) */
    targetRef?: React.RefObject<HTMLElement | null>;
    /** 0.05 ~ 0.25 looks good */
    intensity?: number;
};

export default function CursorGlow({ targetRef, intensity = 0.14 }: Props) {
    const layerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        // Disable on touch devices
        if (typeof window === "undefined") return;
        if ("ontouchstart" in window) return;

        const host: HTMLElement = targetRef?.current ?? document.documentElement;
        const layer = layerRef.current;
        if (!layer || !host) return;

        let raf = 0;
        let lastX = 0.5;
        let lastY = 0.5;

        const setVars = (x: number, y: number) => {
            host.style.setProperty("--glow-x", `${x * 100}%`);
            host.style.setProperty("--glow-y", `${y * 100}%`);
        };

        const onMove = (e: MouseEvent) => {
            const rect = host.getBoundingClientRect();

            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            // clamp
            const cx = Math.max(0, Math.min(1, x));
            const cy = Math.max(0, Math.min(1, y));

            // smooth with RAF
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                // simple lerp
                lastX = lastX + (cx - lastX) * 0.22;
                lastY = lastY + (cy - lastY) * 0.22;
                setVars(lastX, lastY);
            });
        };

        const onLeave = () => {
            // ease back to center
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => setVars(0.5, 0.5));
        };

        // init
        setVars(0.5, 0.5);

        host.addEventListener("mousemove", onMove);
        host.addEventListener("mouseleave", onLeave);

        return () => {
            host.removeEventListener("mousemove", onMove);
            host.removeEventListener("mouseleave", onLeave);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [targetRef]);

    return (
        <div
            ref={layerRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-100"
            style={{
                // stronger + more visible + blends nicely on dark glass
                background: `
          radial-gradient(
            520px at var(--glow-x, 50%) var(--glow-y, 50%),
            rgba(56, 189, 248, ${intensity}),
            transparent 62%
          ),
          radial-gradient(
            680px at calc(var(--glow-x, 50%) + 12%) calc(var(--glow-y, 50%) - 10%),
            rgba(52, 211, 153, ${intensity * 0.85}),
            transparent 65%
          )
        `,
                mixBlendMode: "screen",
                transition: "opacity 450ms ease",
            }}
        />
    );
}
