"use client";

import AuctionRulesQuickView from "./AuctionRulesQuickView";
//import AuctioneerMessages from "./AuctioneerMessages";
//import BidActivityFeed from "./BidActivityFeed";
import HeroSection from "./HeroSection";
import HowBiddingWorks from "./HowBiddingWorks";
import LiveLots, { type Item } from "./LiveLots";
import LoginPopup from "./LoginPopup";
import QuickRegisterPopup from "./QuickRegisterPopup";
import SignupPopup from "./SignupPopup";
import StatsRow from "./StatsRow";
import Testimonials from "./Testimonials";
//import WinningMomentsCarousel from "./WinningMomentsCarousel";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

const PENDING_LOT_KEY = "dealit.pending-lot-detail";

const BASE_ITEMS: Omit<Item, "endAt">[] = [
  {
    id: "AUC-201",
    title: "TAG Heuer Carrera",
    subtitle: "Tourbillon Extreme Sport",
    price: "LKR 2,850,000",
    tag: "Hot",
    brand: "TAG Heuer",
    category: "Watches",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    fullDetails: [
      { label: "Reference Number", value: "350-MATWL" },
      { label: "Complication", value: "Tourbillon" },
      { label: "Gender", value: "Men's" },
      { label: "Dial Color(S)", value: "Semi-skeletonized, Silver" },
      { label: "Movement Type", value: "Manual Wind" },
      { label: "Case Material(S)", value: "White Gold" },
      { label: "Case Size (Mm)", value: "47 x 49" },
      { label: "Case Back", value: "Sapphire display-back, Secured by screws" },
      { label: "Band Material", value: "Crocodile Skin" },
      { label: "Clasp Type", value: "Double-fold clasp" },
      { label: "Clasp Material(S)", value: "White Gold" },
      { label: "Signature", value: "Dial, Case, Movement" },
      { label: "Box", value: "Yes" },
      { label: "Papers", value: "Yes" },
      { label: "SKU", value: "DK76G" },
    ],
    conditionsOfBusiness:
      "Please note that Condition 19 of the Buy Now Marketplace Conditions of Business for buyers doesn't apply to this item. Read more here.",
  },
  {
    id: "AUC-202",
    title: "Panerai Submersible",
    subtitle: "S Brabus Limited Edition",
    price: "LKR 3,250,000",
    tag: "Limited",
    brand: "Panerai",
    category: "Watches",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
  },
  {
    id: "AUC-203",
    title: "3144.1HV",
    subtitle: "Microshot Edition",
    price: "LKR 1,950,000",
    tag: "Featured",
    brand: "Angelus",
    category: "Watches",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
  },
  {
    id: "AUC-204",
    title: "Ball Roadmaster",
    subtitle: "GMT Limited Edition",
    price: "LKR 1,150,000",
    tag: "New",
    brand: "Ball",
    category: "Watches",
    image:
      "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
  },
  {
    id: "AUC-205",
    title: "Skeltec",
    subtitle: "Rose Gold",
    price: "LKR 1,450,000",
    tag: "Bid Now",
    brand: "Other",
    category: "Watches",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
  },
  {
    id: "AUC-206",
    title: "Space Timer",
    subtitle: "Jupiter Edition",
    price: "LKR 980,000",
    tag: "Bid Now",
    brand: "Other",
    category: "Watches",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
  },
];

// stable future endAt per id (prevents blank/ended in UI)
function seededEndAt(id: string, baseNow: number) {
    const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    const minutes = 18 + (seed % 47); // 18..64 mins
    return new Date(baseNow + minutes * 60_000);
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
                "py-4 sm:py-6 lg:py-8",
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
    const [baseNow] = useState(() => Date.now());
    const [authModal, setAuthModal] = useState<
        "login" | "signup" | "quick" | null
    >(null);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const openFromQuery = () => {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("auth");
            if (mode === "login" || mode === "signup" || mode === "quick") {
                setAuthModal(mode);
                history.replaceState(null, "", "/landing");
            }
        };

        const handleOpen = (event: Event) => {
            const detail = (event as CustomEvent).detail as
                | { mode?: string }
                | undefined;
            const mode = detail?.mode;
            if (mode === "login" || mode === "signup" || mode === "quick") {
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

    // Create items once with a stable base timestamp for endAt
    const items: Item[] = useMemo(
        () =>
            BASE_ITEMS.map((x) => ({
                ...x,
                endAt: seededEndAt(x.id, baseNow),
            })),
        [baseNow]
    );

    const hotDealItem = useMemo(
        () => items.find((item) => item.tag.toLowerCase() === "hot") ?? items[0],
        [items]
    );
    const current = hotDealItem;

    const modalWidth =
        authModal === "signup"
            ? "max-w-[620px] sm:max-w-[760px]"
            : authModal === "quick"
            ? "max-w-[420px] sm:max-w-[520px]"
            : "max-w-[380px] sm:max-w-[460px]";

    return (
        <>
            <div className="relative">
                {/* Consistent vertical spacing between blocks */}
                <div className="space-y-4 sm:space-y-6 lg:space-y-8 pb-6 sm:pb-8">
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

                    <Section className="pt-0">
                        <StatsRow />
                    </Section>
                </div>
            </div>

            {authModal &&
                createPortal(
                    <div className="fixed inset-0 z-[9999]">
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 backdrop-blur-md pointer-events-none"
                        />
                        <div className="absolute inset-0 flex items-center justify-center overflow-x-hidden overflow-y-auto p-2 sm:overflow-y-hidden sm:p-10">
                            <div
                                className={[
                                    "auth-modal-scroll relative w-full overflow-visible rounded-2xl",
                                    "max-h-[82dvh]",
                                    "sm:rounded-3xl",
                                    "sm:h-auto sm:max-h-none",
                                    modalWidth,
                                ].join(" ")}
                            >
                                {authModal === "login" ? (
                                    <LoginPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchSignupAction={() => setAuthModal("signup")}
                                        onSwitchQuickAction={() => setAuthModal("quick")}
                                    />
                                ) : authModal === "signup" ? (
                                    <SignupPopup
                                        onCloseAction={() => setAuthModal(null)}
                                        onSuccessAction={() => setAuthModal(null)}
                                        onSwitchLoginAction={() => setAuthModal("login")}
                                        onSwitchQuickAction={() => setAuthModal("quick")}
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
            <style jsx global>{`
                .auth-modal-scroll {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .auth-modal-scroll::-webkit-scrollbar {
                    width: 0;
                    height: 0;
                    display: none;
                }
            `}</style>
        </>
    );
}
