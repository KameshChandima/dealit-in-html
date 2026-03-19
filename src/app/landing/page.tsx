"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import AppNavbar from "@/components/layout/AppNavbar";
import AppFooter from "@/components/layout/AppFooter";
import { scrollToSectionById } from "@/lib/scroll";

const LandingMain = dynamic(() => import("@/components/landing/LandingMain"), {
    ssr: false,
    loading: () => (
        <div className="px-6 py-10">
            <div className="h-[520px] w-full animate-pulse rounded-3xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />
        </div>
    ),
});

export default function LandingPage() {
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (window.location.hash) {
            history.replaceState(null, "", "/landing");
        }
        const params = new URLSearchParams(window.location.search);
        const targetId = params.get("scroll");
        if (!targetId) return;
        const html = document.documentElement;
        const prevBehavior = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        const id = window.setTimeout(() => {
            html.style.scrollBehavior = prevBehavior;
            scrollToSectionById(targetId);
            history.replaceState(null, "", "/landing");
        }, 0);
        return () => {
            html.style.scrollBehavior = prevBehavior;
            clearTimeout(id);
        };
    }, []);

    useEffect(() => {
        if (typeof document === "undefined") return;
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
        document.body.style.position = "";
        document.body.style.touchAction = "";
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 400);
        };
        const id = setTimeout(handleScroll, 0);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            clearTimeout(id);
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#070A12] dark:text-white transition-colors duration-300">
            {/* background glow */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/25" />
                <div className="absolute -right-48 -top-24 h-[520px] w-[520px] rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/25" />
                <div className="absolute bottom-[-220px] left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-emerald-500/8 blur-3xl dark:bg-emerald-500/18" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(15,23,42,0.03),transparent_55%)] dark:bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.06),transparent_55%)]" />
            </div>

            <div className="relative mx-auto flex max-w-[1600px] items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
                <div className="w-full overflow-hidden rounded-[34px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_30px_120px_rgba(0,0,0,0.65)] transition-colors duration-300">
                    <AppNavbar />
                    <LandingMain />
                    <AppFooter />
                </div>
            </div>

            {showScrollTop && (
                <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="Scroll to top"
                    className="fixed bottom-6 right-6 z-[80] grid h-12 w-12 place-items-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-emerald-500/20 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                    ↑
                </button>
            )}
        </div>
    );
}
