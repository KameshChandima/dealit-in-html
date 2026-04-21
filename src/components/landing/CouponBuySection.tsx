"use client";

import { COUPON_PACKAGES, type CouponPackage } from "@/data/couponPackages";
import { isLoggedIn } from "@/lib/api";

const toneStyles: Record<
    string,
    {
        card: string;
        badge: string;
        frame: string;
        meter: string;
        meterTrack: string;
        price: string;
    }
> = {
    bronze: {
        card: "linear-gradient(180deg,#cc3c2c 0%,#c43829 100%)",
        badge: "rgba(255,255,255,0.16)",
        frame: "rgba(255,255,255,0.14)",
        meter: "rgba(255,232,225,0.7)",
        meterTrack: "rgba(255,255,255,0.22)",
        price: "#ffe7e0",
    },
    silver: {
        card: "linear-gradient(180deg,#6d7f92 0%,#617284 100%)",
        badge: "rgba(255,255,255,0.16)",
        frame: "rgba(255,255,255,0.14)",
        meter: "rgba(243,246,249,0.78)",
        meterTrack: "rgba(255,255,255,0.22)",
        price: "#d7e0ea",
    },
    gold: {
        card: "linear-gradient(180deg,#e0ab10 0%,#ca990a 100%)",
        badge: "rgba(255,255,255,0.14)",
        frame: "rgba(255,255,255,0.14)",
        meter: "rgba(255,244,202,0.78)",
        meterTrack: "rgba(255,255,255,0.22)",
        price: "#fff0be",
    },
    diamond: {
        card: "linear-gradient(180deg,#3686bf 0%,#2673ad 100%)",
        badge: "rgba(255,255,255,0.16)",
        frame: "rgba(255,255,255,0.14)",
        meter: "rgba(214,240,255,0.82)",
        meterTrack: "rgba(255,255,255,0.22)",
        price: "#d7efff",
    },
};

function formatLkr(value: number) {
    return `LKR ${value.toLocaleString("en-US")}`;
}

function toneClass(tone: CouponPackage["tone"]) {
    return tone;
}

const maxTokens = Math.max(...COUPON_PACKAGES.map((pkg) => pkg.tokens));

export default function CouponBuySection() {
    return (
        <section className="rounded-[2rem] bg-[#121826] p-5 shadow-[0_30px_90px_rgba(4,8,20,0.42)] sm:p-7">
            <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                    COUPON PACKAGES
                </p>
                <h3 className="mb-1 mt-2 text-2xl font-black text-white sm:text-3xl">
                    Buy Tokens with Coupon Cards
                </h3>
                <p className="mb-6 text-sm text-slate-400 sm:text-base">
                    Choose one of the 4 coupon types and load your wallet for bidding.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {COUPON_PACKAGES.map((pkg) => {
                    const tone = toneStyles[toneClass(pkg.tone)];
                    const valueRatio = pkg.tokens / pkg.lkr;
                    const meterWidth = Math.max(26, Math.round((pkg.tokens / maxTokens) * 100));

                    return (
                        <article
                            key={pkg.id}
                            className="relative flex min-h-[430px] flex-col overflow-hidden rounded-[1.75rem] shadow-[0_18px_44px_rgba(0,0,0,0.28)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(0,0,0,0.35)]"
                            style={{ background: tone.card }}
                        >
                            <div className="flex min-h-0 flex-1 flex-col p-5 text-white sm:p-6">
                                <div className="mb-5 flex items-center justify-between gap-3">
                                    <span
                                        className="rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.12em] text-white"
                                        style={{
                                            background: tone.badge,
                                        }}
                                    >
                                        {pkg.tier}
                                    </span>
                                    {pkg.badge && (
                                        <span
                                            className="rounded-full px-3 py-1.5 text-[11px] font-bold text-white"
                                            style={{
                                                background: tone.badge,
                                            }}
                                        >
                                            {pkg.badge}
                                        </span>
                                    )}
                                </div>

                                <p className="m-0 text-[2rem] font-black uppercase leading-none tracking-tight text-white">
                                    {pkg.tier}
                                </p>
                                <p className="mt-1 text-xl font-semibold leading-tight text-white/92">
                                    {pkg.name.replace(`${pkg.tier} `, "")}
                                </p>
                                <p className="mt-1 text-[15px] leading-snug text-white/72">{pkg.offerText}</p>

                                <div className="mt-8">
                                    <p className="text-[3.35rem] font-black leading-[0.9] tracking-tight text-white">
                                        {pkg.tokens.toLocaleString("en-US")}
                                    </p>
                                    <p className="mt-2 text-[1.05rem] font-bold" style={{ color: tone.price }}>
                                        {formatLkr(pkg.lkr)}
                                    </p>
                                </div>

                                {/* <div className="mt-6">
                                    <p className="text-sm font-semibold text-white/76">Value tier</p>
                                    <div
                                        className="mt-2 h-2.5 overflow-hidden rounded-full"
                                        style={{ background: tone.meterTrack }}
                                    >
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${meterWidth}%`,
                                                background: tone.meter,
                                            }}
                                        />
                                    </div>
                                    <p className="mt-3 text-[13px] font-semibold text-white/72">
                                        {valueRatio.toFixed(2)} LKR / token
                                    </p>
                                </div> */}

                                <div className="relative mx-[-1.5rem] mt-7 h-7 sm:mx-[-1.75rem]">
                                    <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 border-t border-dashed border-white/20" />
                                    <div className="absolute left-0 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#121826]" />
                                    <div className="absolute right-0 top-1/2 h-6 w-6 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#121826]" />
                                </div>

                                <div className="mt-auto pt-5">
                                    <p className="mb-3 text-[11px] font-black uppercase tracking-[0.2em] text-white/28">
                                        {pkg.prefix}
                                    </p>
                                    <button
                                        type="button"
                                        className="w-full rounded-[1.15rem] bg-black/10 px-4 py-4 text-2xl font-black text-white transition hover:bg-black/16 cursor-pointer"
                                        onClick={() => {
                                            if (typeof window !== "undefined") {
                                                if (isLoggedIn()) {
                                                    window.location.href = "/dealitpay.html";
                                                } else {
                                                    window.dispatchEvent(
                                                        new CustomEvent("open-auth-modal", { detail: { mode: "login" } })
                                                    );
                                                }
                                            }
                                        }}
                                    >
                                        Buy <span aria-hidden="true">→</span>
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
