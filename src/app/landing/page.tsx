"use client";

import AppNavbar from "@/components/layout/AppNavbar";
import AppFooter from "@/components/layout/AppFooter";
import LandingMain from "@/components/landing/LandingMain";

export default function LandingPage() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[#070A12] text-white">
            {/* background glow */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-cyan-500/25 blur-3xl" />
                <div className="absolute -right-48 -top-24 h-[520px] w-[520px] rounded-full bg-indigo-500/25 blur-3xl" />
                <div className="absolute bottom-[-220px] left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-emerald-500/18 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.06),transparent_55%)]" />
            </div>

            <div className="relative mx-auto flex max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
                <div className="w-full max-w-6xl overflow-hidden rounded-[34px] border border-white/10 bg-white/[0.05] shadow-[0_30px_120px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
                    <AppNavbar />
                    <LandingMain />
                    <AppFooter />
                </div>
            </div>
        </div>
    );
}