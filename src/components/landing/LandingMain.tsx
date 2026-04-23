"use client";

import HeroSection from "./HeroSection";
import LiveLots, { type Item } from "./LiveLots";
import { getAllItems } from "@/components/admin/cim/api";
import dynamic from "next/dynamic";
//import WinningMomentsCarousel from "./WinningMomentsCarousel";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";


const HowBiddingWorks = dynamic(() => import("./HowBiddingWorks"), {
    loading: () => <div className="h-40 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />,
});
const Testimonials = dynamic(() => import("./Testimonials"), {
    loading: () => <div className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />,
});
const AuctionRulesQuickView = dynamic(() => import("./AuctionRulesQuickView"), {
    loading: () => <div className="h-36 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />,
});
const StatsRow = dynamic(() => import("./StatsRow"), {
    loading: () => <div className="h-40 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />,
});
const CouponBuySection = dynamic(() => import("./CouponBuySection"), {
    loading: () => <div className="h-48 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />,
});

const LoginPopup = dynamic(() => import("./LoginPopup"), {
    ssr: false,
    loading: () => <div className="h-[420px] w-full animate-pulse rounded-2xl border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/5" />,
});
const SignupPopup = dynamic(() => import("./SignupPopup"), {
    ssr: false,
    loading: () => <div className="h-[560px] w-full animate-pulse rounded-2xl border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/5" />,
});
const QuickRegisterPopup = dynamic(() => import("./QuickRegisterPopup"), {
    ssr: false,
    loading: () => <div className="h-[440px] w-full animate-pulse rounded-2xl border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/5" />,
});
const ForgotPasswordPopup = dynamic(() => import("./ForgetPasswordPopup"), {
    ssr: false,
    loading: () => <div className="h-[420px] w-full animate-pulse rounded-2xl border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/5" />,
});
const ProfileCompletionModal = dynamic(() => import("../ProfileCompletionModal"), {
    ssr: false,
});

const PENDING_LOT_KEY = "dealit.pending-lot-detail";
const END_AT_MAP_KEY = "dealit.endAtById";
const END_AT_BASE_KEY = "dealit.endAtBase";
const WATCH_PNG_IMAGES = [
  "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
  "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
  "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
  "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
];
const HERO_ITEM_BASE: Omit<Item, "endAt"> = {
    id: "HERO-CARTIER-76",
    title: "Cartier Santos Chronograph",
    subtitle: "Ultra High • Refurbished",
    price: "LKR 787,500",
    tag: "Hot",
    brand: "Cartier",
    category: "Watches",
    image: WATCH_PNG_IMAGES[0],
    images: WATCH_PNG_IMAGES.slice(0, 3),
    description:
        "Refurbished Cartier chronograph with certified components and verified authenticity.",
    fullDetails: [
        { label: "Condition", value: "Refurbished" },
        { label: "Authenticity", value: "Verified" },
        { label: "Material", value: "Stainless Steel" },
    ],
    conditionsOfBusiness:
        "Includes authenticity verification and secure escrow for all winning bids.",
};
const FALLBACK_ITEM: Omit<Item, "endAt"> = {
    id: "ITM-FALLBACK",
    title: "Carbon Chronograph",
    subtitle: "Limited Edition",
    price: "LKR 0",
    tag: "Featured",
    brand: "Tag Heuer",
    category: "Watches",
    image:
        WATCH_PNG_IMAGES[0],
    images: WATCH_PNG_IMAGES.slice(0, 3),
    fullDetails: [
        { label: "Status", value: "Preparing listings" },
        { label: "Category", value: "Auctions" },
    ],
    conditionsOfBusiness:
        "Listings are being refreshed. Please check back in a moment.",
};

function formatLkr(value: number) {
    return `LKR ${Math.max(0, Math.round(value)).toLocaleString("en-US")}`;
}

function normalizeImageUrl(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("data:") ||
        trimmed.startsWith("blob:") ||
        trimmed.startsWith("/")
    ) {
        return trimmed;
    }
    return `/${trimmed}`;
}

function toTitleCase(value: string) {
    return value
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function isPngImageUrl(value: string) {
    if (!value) return false;
    const lower = value.toLowerCase();
    try {
        const url = new URL(value, "https://example.com");
        return url.pathname.toLowerCase().endsWith(".png");
    } catch {
        return lower.includes(".png");
    }
}

function buildLandingItems(): Omit<Item, "endAt">[] {
    const source = getAllItems()
        .filter((item) => item.status !== "archived")
        .sort((a, b) => b.currentHighestBid - a.currentHighestBid)
        .slice(0, 18);

    if (!source.length) return [];

    return source.map((item, index) => {
        const primaryImage = normalizeImageUrl(
            item.images.find((image) => image.isPrimary)?.url ??
                item.images[0]?.url ??
                "",
        );
        const watchImage = WATCH_PNG_IMAGES[index % WATCH_PNG_IMAGES.length];
        const imagePool = [
            ...item.images.map((image) => normalizeImageUrl(image.url)),
            watchImage,
            primaryImage,
            FALLBACK_ITEM.image,
        ].filter(Boolean);
        const uniqueImages = Array.from(new Set(imagePool)).slice(0, 5);

        const topTag = item.tags[0]?.name ? toTitleCase(item.tags[0].name) : "";
        const tag =
            topTag ||
            (item.isFeatured ? "Featured" : item.status === "active" ? "Live" : "Inactive");

        const subtitle = [item.model, toTitleCase(item.condition)]
            .filter(Boolean)
            .join(" • ");

        return {
            id: item.id,
            title: item.title,
            subtitle: subtitle || item.auctionTitle,
            description: item.description,
            price: formatLkr(item.currentHighestBid || item.startingPrice),
            tag,
            brand: item.brand || "Other",
            category: "Watches",
            image: watchImage || primaryImage || FALLBACK_ITEM.image,
            images: uniqueImages.length ? uniqueImages : WATCH_PNG_IMAGES.slice(0, 3),
            fullDetails: [
                { label: "SKU", value: item.sku || "-" },
                { label: "Condition", value: toTitleCase(item.condition) },
                { label: "Type", value: "Watches" },
                { label: "Seller", value: item.sellerName },
                { label: "Auction", value: item.auctionTitle },
                { label: "Views", value: `${item.viewsCount}` },
                { label: "Bids", value: `${item.bidCount}` },
                ...item.specifications.slice(0, 8).map((spec) => ({
                    label: spec.key,
                    value: spec.value,
                })),
            ],
            conditionsOfBusiness:
                "Bids are final. Duplicate bids are disqualified. Item details are provided by verified sellers.",
        };
    });
}

// stable future endAt per id (prevents blank/ended in UI)
function seededEndAt(id: string, baseNow: number, minMinutes = 18, maxMinutes = 64) {
    const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    const span = Math.max(1, maxMinutes - minMinutes + 1);
    const minutes = minMinutes + (seed % span);
    return new Date(baseNow + minutes * 60_000);
}

function seededDurationMs(id: string) {
    const options = [
        15 * 60_000,
        20 * 60_000,
        60 * 60_000,
        5 * 60 * 60_000,
        12 * 60 * 60_000,
        24 * 60 * 60_000,
        3 * 24 * 60 * 60_000,
    ];
    const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    return options[seed % options.length];
}

function loadEndAtMap(): Record<string, number> {
    if (typeof window === "undefined") return {};
    try {
        const raw = window.localStorage.getItem(END_AT_MAP_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function saveEndAtMap(map: Record<string, number>) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(END_AT_MAP_KEY, JSON.stringify(map));
    } catch {
        // ignore write errors
    }
}

const MAX_DURATION_MS = 3 * 24 * 60 * 60_000;
function getStableBaseNow() {
    if (typeof window === "undefined") return Date.now();
    const raw = window.localStorage.getItem(END_AT_BASE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) {
        if (parsed + MAX_DURATION_MS > Date.now()) return parsed;
    }
    const now = Date.now();
    try {
        window.localStorage.setItem(END_AT_BASE_KEY, String(now));
    } catch {
        // ignore write errors
    }
    return now;
}

// Consistent section wrapper (same left/right padding everywhere)
// + consistent vertical rhythm using py, and you can tune it once here.
function Section({
    children,
    className = "",
    id,
}: {
    children: React.ReactNode;
    className?: string;
    id?: string;
}) {
    return (
        <section
            className={[
                "relative px-4 sm:px-6 lg:px-8",
                "py-2 sm:py-3 lg:py-4",
                "scroll-mt-24 sm:scroll-mt-28 lg:scroll-mt-32",
                className,
            ].join(" ")}
            id={id}
        >
            {children}
        </section>
    );
}

export default function LandingMain() {
    const [active, setActive] = useState(0);
    const [items, setItems] = useState<Item[]>(() => [
        { ...FALLBACK_ITEM, endAt: undefined },
    ]);
    const [heroEndAt, setHeroEndAt] = useState<number | null>(null);
    const [authModal, setAuthModal] = useState<
        "login" | "signup" | "quick" | "forgot" | null
    >(null);
    const [profilePromptOpen, setProfilePromptOpen] = useState(false);
    const [profilePromptReason, setProfilePromptReason] = useState<
        "first-login" | "auction-won" | "manual"
    >("first-login");

    useEffect(() => {
        if (typeof window === "undefined") return;
        const baseNow = getStableBaseNow();
        const baseItems = buildLandingItems();
        const normalizedBase = baseItems.length ? baseItems : [FALLBACK_ITEM];
        const endAtMap = loadEndAtMap();
        const getOrCreateEndAt = (id: string, minMinutes = 18, maxMinutes = 64) => {
            const existing = endAtMap[id];
            if (Number.isFinite(existing) && existing > Date.now()) {
                return new Date(existing);
            }
            const next = seededEndAt(id, baseNow, minMinutes, maxMinutes);
            endAtMap[id] = next.getTime();
            return next;
        };

        const withEndAt = normalizedBase.map((x) => {
            const existing = endAtMap[x.id];
            if (Number.isFinite(existing) && existing > Date.now()) {
                return { ...x, endAt: new Date(existing) };
            }
            const next = new Date(baseNow + seededDurationMs(x.id));
            endAtMap[x.id] = next.getTime();
            return { ...x, endAt: next };
        });
        // hero gets its own stable duration
        const heroExisting = endAtMap[HERO_ITEM_BASE.id];
        const hero =
            Number.isFinite(heroExisting) && heroExisting > Date.now()
                ? new Date(heroExisting)
                : new Date(baseNow + seededDurationMs(HERO_ITEM_BASE.id));
        endAtMap[HERO_ITEM_BASE.id] = hero.getTime();
        setHeroEndAt(hero.getTime());
        saveEndAtMap(endAtMap);
        setItems(withEndAt);
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const handleOpenPrompt = (event: Event) => {
            const detail = (event as CustomEvent<{ reason?: "first-login" | "auction-won" | "manual" }>).detail;
            setProfilePromptReason(detail?.reason ?? "first-login");
            setProfilePromptOpen(true);
        };
        window.addEventListener("open-profile-completion", handleOpenPrompt as EventListener);
        return () =>
            window.removeEventListener("open-profile-completion", handleOpenPrompt as EventListener);
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const openFromQuery = () => {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("auth");
            if (
                mode === "login" ||
                mode === "signup" ||
                mode === "quick" ||
                mode === "forgot"
            ) {
                setAuthModal(mode);
                history.replaceState(null, "", "/landing");
            }
        };

        const handleOpen = (event: Event) => {
            const detail = (event as CustomEvent).detail as
                | { mode?: string }
                | undefined;
            const mode = detail?.mode;
            if (
                mode === "login" ||
                mode === "signup" ||
                mode === "quick" ||
                mode === "forgot"
            ) {
                setAuthModal(mode);
            } else {
                setAuthModal("login");
            }
        };

        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === "auth-success") {
                setAuthModal(null);
            }
        };

        openFromQuery();
        window.addEventListener("open-auth-modal", handleOpen as EventListener);
        window.addEventListener("message", handleMessage);

        return () => {
            window.removeEventListener(
                "open-auth-modal",
                handleOpen as EventListener
            );
            window.removeEventListener("message", handleMessage);
        };
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const raw = window.sessionStorage.getItem(PENDING_LOT_KEY);
        if (!raw) return;
        window.sessionStorage.removeItem(PENDING_LOT_KEY);
        const id = window.setTimeout(() => {
            try {
                const lot = JSON.parse(raw);
                window.dispatchEvent(
                    new CustomEvent("open-lot-detail-modal", { detail: lot }),
                );
            } catch {
                // ignore malformed pending payloads
            }
        }, 0);
        return () => window.clearTimeout(id);
    }, []);

    useEffect(() => {
        if (typeof document === "undefined") return;
        const body = document.body;
        const html = document.documentElement;
        const prevBodyOverflow = body.style.overflow;
        const prevBodyTouchAction = body.style.touchAction;
        const prevHtmlOverflow = html.style.overflow;

        if (authModal) {
            body.style.overflow = "hidden";
            body.style.touchAction = "none";
            html.style.overflow = "hidden";
        } else {
            body.style.overflow = "";
            body.style.touchAction = "";
            html.style.overflow = "";
        }

        return () => {
            body.style.overflow = prevBodyOverflow;
            body.style.touchAction = prevBodyTouchAction;
            html.style.overflow = prevHtmlOverflow;
        };
    }, [authModal]);

    const heroItem = useMemo(
        () => ({ ...HERO_ITEM_BASE, endAt: heroEndAt ?? undefined }),
        [heroEndAt],
    );
    const current = heroItem ?? items[0];

    const modalWidth =
        authModal === "signup"
            ? "max-w-[640px] lg:max-w-[760px] xl:max-w-[860px] 2xl:max-w-[920px]"
            : authModal === "quick"
            ? "max-w-[420px] lg:max-w-[520px] xl:max-w-[560px]"
            : authModal === "forgot"
            ? "max-w-[420px] lg:max-w-[520px] xl:max-w-[560px]"
            : "max-w-[390px] lg:max-w-[470px] xl:max-w-[520px]";

    return (
        <>
            <div className="relative">
                {/* Consistent vertical spacing between blocks */}
                <div className="space-y-2 sm:space-y-3 lg:space-y-4 pb-3 sm:pb-4">
                    {/* Hero keeps its own internal padding; do not wrap in Section */}
                    <HeroSection
                        current={current}
                        active={0}
                        total={1}
                        onPrevAction={() => {}}
                        onNextAction={() => {}}
                    />

                    <Section className="pt-0" id="live-lots">
                        <LiveLots
                            items={items}
                            activeIndex={active}
                            onSelectAction={setActive}
                        />
                    </Section>

                    <Section id="how-bidding-works">
                        <HowBiddingWorks />
                    </Section>

                    {/* <Section className="pt-0">
                        <BidActivityFeed basePrice={current.price} />
                    </Section> */}


                    {/* <Section className="pt-0">
                        <WinningMomentsCarousel />
                    </Section> */}

                    <Section className="pt-0">
                        <Testimonials />
                    </Section>

                    {/* <Section className="pt-0">
                        <AuctioneerMessages />
                    </Section> */}

                    {/* Live lots already has top margin inside; reduce wrapper padding-top */}
                    

                    <Section className="pt-0">
                        <AuctionRulesQuickView />
                    </Section>

                    <Section className="pt-0" id="coupon-packages">
                        <CouponBuySection />
                    </Section>

                    <Section className="pt-0">
                        <StatsRow />
                    </Section>
                </div>
            </div>

            {authModal &&
                createPortal(
                    <div className="fixed inset-0 z-[10020]">
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 backdrop-blur-md"
                            onClick={() => setAuthModal(null)}
                            onTouchEnd={() => setAuthModal(null)}
                            role="presentation"
                        />
                        <div
                            className="absolute inset-0 flex items-center justify-center overflow-x-hidden overflow-y-auto p-3 sm:p-4 lg:p-6 xl:p-8"
                            onClick={() => setAuthModal(null)}
                            onTouchEnd={() => setAuthModal(null)}
                            role="presentation"
                        >
                            <div
                                className={[
                                    "relative w-full overflow-visible rounded-2xl",
                                    "max-h-[88dvh] lg:max-h-[90dvh]",
                                    "sm:rounded-3xl sm:h-auto",
                                    modalWidth,
                                ].join(" ")}
                                onClick={(e) => e.stopPropagation()}
                                onTouchEnd={(e) => e.stopPropagation()}
                            >
                                {authModal === "login" ? (
                                    <LoginPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchSignupAction={() => setAuthModal("signup")}
                                        onSwitchQuickAction={() => setAuthModal("quick")}
                                        onForgotPasswordAction={() => setAuthModal("forgot")}
                                    />
                                ) : authModal === "signup" ? (
                                    <SignupPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchLoginAction={() => setAuthModal("login")}
                                        onSwitchQuickAction={() => setAuthModal("quick")}
                                    />
                                ) : authModal === "forgot" ? (
                                    <ForgotPasswordPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchLoginAction={() => setAuthModal("login")}
                                    />
                                ) : (
                                    <QuickRegisterPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchLoginAction={() => setAuthModal("login")}
                                        onSwitchSignupAction={() => setAuthModal("signup")}
                                    />
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
            <ProfileCompletionModal
                isOpen={profilePromptOpen}
                reason={profilePromptReason}
                onClose={() => setProfilePromptOpen(false)}
                onNavigateToProfile={() => {
                    setProfilePromptOpen(false);
                    window.location.assign("/profile");
                }}
            />
        </>
    );
}
