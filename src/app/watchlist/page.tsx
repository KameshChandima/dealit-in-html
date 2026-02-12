"use client";

import AppFooter from "@/components/layout/AppFooter";
import AppNavbar from "@/components/layout/AppNavbar";
import { WatchlistContent, SectionStyles } from "@/components/profile/sections";

export default function WatchlistPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <AppNavbar />
      <main className="mx-auto max-w-5xl px-6 py-24">
        <WatchlistContent />
      </main>
      <AppFooter />
      <SectionStyles />
    </div>
  );
}
