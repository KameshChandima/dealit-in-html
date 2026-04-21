"use client";

import { COUPON_PACKAGES, type CouponPackage } from "@/data/couponPackages";
import { isLoggedIn } from "@/lib/api";
import { useEffect, useState } from "react";

const toneStyles: Record<
    string,
    {
        topBar: string;
        topBadge: string;
        iconRing: string;
        iconInner: string;
        iconAccent: string;
        tokenText: string;
        ctaBg: string;
        ctaText: string;
        ctaShadow: string;
    }
> = {
    bronze: {
        topBar: "linear-gradient(180deg,#b46d43 0%,#8b4f30 100%)",
        topBadge: "linear-gradient(180deg,#7c472a 0%,#5f341e 100%)",
        iconRing: "linear-gradient(180deg,#8f5633 0%,#6f4227 100%)",
        iconInner: "linear-gradient(180deg,#f4c06e 0%,#d8933f 100%)",
        iconAccent: "#8b4f30",
        tokenText: "#8b4f30",
        ctaBg: "linear-gradient(180deg,#8f5633 0%,#6f4227 100%)",
        ctaText: "#fff5eb",
        ctaShadow: "0 10px 24px rgba(111,66,39,0.28)",
    },
    silver: {
        topBar: "linear-gradient(180deg,#c4cad4 0%,#b2b8c3 100%)",
        topBadge: "linear-gradient(180deg,#7a8fb1 0%,#61789d 100%)",
        iconRing: "linear-gradient(180deg,#bbc4d3 0%,#a9b5c7 100%)",
        iconInner: "linear-gradient(180deg,#f2f5fa 0%,#dce4ef 100%)",
        iconAccent: "#637a9f",
        tokenText: "#324962",
        ctaBg: "linear-gradient(180deg,#6a85ad 0%,#57729a 100%)",
        ctaText: "#eff6ff",
        ctaShadow: "0 10px 24px rgba(87,114,154,0.28)",
    },
    gold: {
        topBar: "linear-gradient(180deg,#f3c853 0%,#e9b82f 100%)",
        topBadge: "linear-gradient(180deg,#d8a22c 0%,#bb8a20 100%)",
        iconRing: "linear-gradient(180deg,#efd17c 0%,#ddb855 100%)",
        iconInner: "linear-gradient(180deg,#f9e3ab 0%,#efc961 100%)",
        iconAccent: "#b8861f",
        tokenText: "#966812",
        ctaBg: "linear-gradient(180deg,#dfb238 0%,#c99823 100%)",
        ctaText: "#fff8e6",
        ctaShadow: "0 10px 24px rgba(201,152,35,0.28)",
    },
    diamond: {
        topBar: "linear-gradient(180deg,#6ab2c8 0%,#4b9ab3 100%)",
        topBadge: "linear-gradient(180deg,#3a7e9f 0%,#2d6d8a 100%)",
        iconRing: "linear-gradient(180deg,#76b8cb 0%,#5ea7be 100%)",
        iconInner: "linear-gradient(180deg,#d7f2fb 0%,#acd9e8 100%)",
        iconAccent: "#2f728f",
        tokenText: "#2d6d8a",
        ctaBg: "linear-gradient(180deg,#4c98b2 0%,#3a829a 100%)",
        ctaText: "#eafaff",
        ctaShadow: "0 10px 24px rgba(58,130,154,0.28)",
    },
};

function formatLkr(value: number) {
    return `LKR ${value.toLocaleString("en-US")}`;
}

function toneClass(tone: CouponPackage["tone"]) {
    return tone;
}

function TierIcon({
    tone,
    color,
}: {
    tone: CouponPackage["tone"];
    color: string;
}) {
    if (tone === "gold") {
        return (
            <svg width="78" height="78" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M5 11.5L7.6 8.2H16.4L19 11.5L16.4 14.8H7.6L5 11.5Z"
                    fill={color}
                    stroke={color}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                />
                <path d="M8.2 10.4H15.8" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
                <path d="M7.8 12.6H16.2" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
            </svg>
        );
    }

    if (tone === "diamond") {
        return (
            <svg width="78" height="78" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M7 9L10 5.8H14L17 9L12 17.2L7 9Z"
                    fill={color}
                    stroke={color}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                />
                <path d="M10 9L12 17.2L14 9" stroke="white" strokeWidth="1.1" opacity="0.45" />
                <path d="M7 9H17" stroke="white" strokeWidth="1.1" opacity="0.45" />
            </svg>
        );
    }

    if (tone === "bronze") {
        return (
            <svg width="78" height="78" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="11" r="4.8" fill={color} stroke={color} strokeWidth="1.2" />
                <path d="M9.5 15.6L7.8 19L10.7 17.4L12 19.4L13.3 17.4L16.2 19L14.5 15.6" fill={color} stroke={color} strokeWidth="1" />
                <circle cx="12" cy="11" r="2.1" fill="white" opacity="0.35" />
            </svg>
        );
    }

    return (
        <svg width="78" height="78" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="11" r="5.2" fill={color} stroke={color} strokeWidth="1.2" />
            <path d="M7.6 11H16.4" stroke="white" strokeWidth="1.2" opacity="0.5" />
            <path d="M12 6.2V15.8" stroke="white" strokeWidth="1.2" opacity="0.35" />
        </svg>
    );
}

export default function CouponBuySection() {
    const [isDark, setIsDark] = useState<boolean>(
        () =>
            typeof window !== "undefined" &&
            document.documentElement.classList.contains("dark"),
    );

    useEffect(() => {
        const checkTheme = () => {
            setIsDark(document.documentElement.classList.contains("dark"));
        };
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });
        return () => observer.disconnect();
    }, []);

    return (
        <section className="rounded-[2rem] border border-slate-200 bg-[#f2f0ee] p-5 shadow-[0_22px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#141a26] dark:shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:p-7">
            <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-white/45">
                    COUPON PACKAGES
                </p>
                <h3 className="mb-1 mt-2 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
                    Buy Tokens with Coupon Cards
                </h3>
                <p className="mb-6 text-sm text-slate-600 dark:text-white/60 sm:text-base">
                    Choose one of the 4 coupon types and load your wallet for bidding.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {COUPON_PACKAGES.map((pkg) => {
                    const tone = toneStyles[toneClass(pkg.tone)];

                    return (
                        <article
                            key={pkg.id}
                            className="relative overflow-hidden rounded-[1.1rem] border border-slate-300 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-1 dark:border-white/10 dark:bg-[#101723] dark:shadow-[0_16px_30px_rgba(0,0,0,0.35)]"
                        >
                            <div className="px-4 pt-4">
                                <div
                                    className="mb-4 rounded-t-[0.8rem] p-3 pb-2"
                                    style={{ background: tone.topBar }}
                                >
                                    <div className="flex items-center justify-center">
                                        <span
                                            className="rounded-full px-6 py-1 text-base font-black uppercase tracking-[0.08em] text-white"
                                            style={{ background: tone.topBadge }}
                                        >
                                            {pkg.tier}
                                        </span>
                                    </div>
                                </div>
                                <div className="px-2 text-center">
                                    <p className="text-[1.8rem] font-black leading-none text-slate-900 dark:text-white sm:text-[2rem]">
                                        {pkg.tokens.toLocaleString("en-US")}
                                    </p>
                                    <p className="text-[0.9rem] font-black tracking-[0.08em] text-slate-700 dark:text-white/70">
                                        TOKENS
                                    </p>
                                </div>
                            </div>

                            <div className="px-4 pb-4">
                                <div className="mb-3 mt-2 flex justify-center">
                                    <div
                                        className="pointer-events-none z-10 h-[104px] w-[104px] rounded-full p-[8px]"
                                        style={{ background: tone.iconRing }}
                                    >
                                        <span
                                            className="grid h-full w-full place-items-center rounded-full border-2 border-white/70"
                                            style={{ background: tone.iconInner }}
                                        >
                                            <TierIcon tone={pkg.tone} color={tone.iconAccent} />
                                        </span>
                                    </div>
                                </div>

                                <div className="rounded-[1rem] border border-slate-200 bg-[#fbfbfb] p-3 text-center dark:border-white/10 dark:bg-[#151e2b]">
                                    <p className="text-[0.95rem] font-semibold text-slate-700 dark:text-white/80">
                                        {pkg.offerText}
                                    </p>
                                    <div className="my-2 border-t border-dashed border-slate-300 dark:border-white/20" />
                                    <p className="text-[2rem] font-black leading-none text-slate-900 dark:text-white">
                                        {formatLkr(pkg.lkr).replace("LKR ", "LKR ")}
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-slate-600 dark:text-white/55">
                                        ~{(pkg.lkr / pkg.tokens).toFixed(1)} LKR per token
                                    </p>
                                </div>

                                <div className="mt-4 px-1">
                                    {pkg.badge && (
                                        <p
                                            className="mb-2 rounded-md px-2 py-1 text-center text-xs font-bold uppercase tracking-[0.08em]"
                                            style={{
                                                color: tone.tokenText,
                                                background: isDark ? "rgba(255,255,255,0.08)" : "#f2efe9",
                                            }}
                                        >
                                            {pkg.badge}
                                        </p>
                                    )}
                                    <button
                                        type="button"
                                        className="w-full rounded-full px-4 py-3 text-[1.05rem] font-extrabold transition hover:brightness-105 cursor-pointer"
                                        style={{
                                            background: tone.ctaBg,
                                            color: tone.ctaText,
                                            boxShadow: tone.ctaShadow,
                                        }}
                                        onClick={() => {
                                            if (typeof window !== "undefined") {
                                                if (isLoggedIn()) {
                                                    window.location.href = "/dealitpay.html";
                                                } else {
                                                    window.dispatchEvent(
                                                        new CustomEvent("open-auth-modal", { detail: { mode: "login" } }),
                                                    );
                                                }
                                            }
                                        }}
                                    >
                                        Buy Now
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
