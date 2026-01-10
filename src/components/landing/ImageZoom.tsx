
"use client";

import Image from "next/image";

export default function ImageZoom({
    src,
    open,
}: {
    src: string | null;
    open: boolean;
}) {
    if (!open || !src) return null;

    return (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 backdrop-blur-sm">
            {/* IMPORTANT: pointer-events-none so it won't steal hover and cause flicker */}
            <div className="pointer-events-none relative mx-4 w-full max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-4 shadow-[0_40px_120px_rgba(0,0,0,0.7)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black/30">
                    <Image src={src} alt="Zoomed item" fill className="object-contain" priority />
                </div>
                <div className="mt-3 text-center text-xs text-white/60">
                    Hover preview (move out to close)
                </div>
            </div>
        </div>
    );
}