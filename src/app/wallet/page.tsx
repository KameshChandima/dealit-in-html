"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import AppFooter from "@/components/layout/AppFooter";
import AppNavbar from "@/components/layout/AppNavbar";
import { isLoggedIn } from "@/lib/api";

type TokenPlan = {
  id: string;
  name: string;
  tokens: number;
  priceLkr: number;
  popular?: boolean;
  features: string[];
};

const TOKEN_PLANS: TokenPlan[] = [
  {
    id: "starter",
    name: "Starter",
    tokens: 10_000,
    priceLkr: 3_500,
    features: [
      "Great for trying Deal It",
      "Access to all core features",
      "Tokens never expire",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tokens: 50_000,
    priceLkr: 15_000,
    features: [
      "Ideal for regular bidders",
      "Access to all core features",
      "Tokens never expire",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tokens: 150_000,
    priceLkr: 39_000,
    popular: true,
    features: [
      "Best value for power users",
      "Priority queue access",
      "Tokens never expire",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tokens: 500_000,
    priceLkr: 120_000,
    features: [
      "Built for high-volume teams",
      "Priority support",
      "Tokens never expire",
    ],
  },
];

function formatLkr(n: number) {
  return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

export default function WalletPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setAuthed(isLoggedIn());
    const id = window.setTimeout(sync, 0);
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const plans = useMemo(() => TOKEN_PLANS, []);

  const handleBuy = useCallback(
    (plan: TokenPlan) => {
      if (!authed) {
        router.push("/landing?auth=login");
        return;
      }
      setToast(`${plan.name} plan selected (${formatLkr(plan.priceLkr)}).`);
    },
    [authed, router],
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <AppNavbar />
      <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#070c18] to-[#050914] p-5 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="absolute -right-40 -bottom-40 h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
          </div>

          <div className="relative">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                Token Plans
              </div>
              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Buy <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Tokens</span>
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-white/60 sm:text-base">
                Plans are visible to everyone. Purchasing tokens requires login.
                All prices are shown in LKR.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {plans.map((plan) => {
                const pricePerToken = plan.priceLkr / plan.tokens;
                return (
                  <article
                    key={plan.id}
                    className={`relative overflow-hidden rounded-2xl border p-5 ${
                      plan.popular
                        ? "border-emerald-400/60 bg-emerald-500/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute right-4 top-4 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Most Popular
                      </div>
                    )}

                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">
                      {plan.name}
                    </div>
                    <div className="mt-3 text-4xl font-black leading-none text-white">
                      {plan.tokens.toLocaleString("en-US")}
                    </div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/40">
                      Tokens
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-5">
                      <div className="text-4xl font-black">{formatLkr(plan.priceLkr)}</div>
                      <div className="mt-1 text-xs text-white/50">
                        {formatLkr(pricePerToken)} / token
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-white/80">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handleBuy(plan)}
                      className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                        plan.popular
                          ? "bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                          : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                      }`}
                    >
                      {authed ? `Buy ${plan.name}` : "Login to Buy"}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <AppFooter />
      {toast && (
        <div className="fixed left-1/2 top-8 z-[1000] -translate-x-1/2 rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
