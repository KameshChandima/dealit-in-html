"use client";

import { useMemo, useState } from "react";

import HeroSection from "./HeroSection";
import HowBiddingWorks from "./HowBiddingWorks";
import CallToActionBanner from "./CallToActionBanner";
import BidActivityFeed from "./BidActivityFeed";
import StatsRow from "./StatsRow";
import WinningMomentsCarousel from "./WinningMomentsCarousel";
import Testimonials from "./Testimonials";
import AuctioneerMessages from "./AuctioneerMessages";
import LiveLots, { type Item } from "./LiveLots";
import AuctionRulesQuickView from "./AuctionRulesQuickView";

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
            "https://cdn.shopify.com/s/files/1/0125/7792/files/TAGHeuerCarreraChronographTourbillonExtremeSportTH-CarbonspringLimitedEditionWatchCBU5091.FT63054_large.png?v=1756978044",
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

    const prev = () => setActive((p) => (p - 1 + items.length) % items.length);
    const next = () => setActive((p) => (p + 1) % items.length);

    return (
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

                <Section>
                    <HowBiddingWorks />
                </Section>

                {/* CTA: keep it simple + aligned */}
                <Section className="pt-0">
                    <CallToActionBanner stickyOnDesktop />
                </Section>

                <Section className="pt-0">
                    <BidActivityFeed basePrice={current.price} />
                </Section>


                <Section className="pt-0">
                    <WinningMomentsCarousel />
                </Section>

                <Section className="pt-0">
                    <Testimonials />
                </Section>

                <Section className="pt-0">
                    <AuctioneerMessages />
                </Section>

                {/* Live lots already has top margin inside; reduce wrapper padding-top */}
                <Section className="pt-0" id="live-lots">
                    <LiveLots items={items} activeIndex={active} onSelectAction={setActive} />
                </Section>

                <Section className="pt-0">
                    <AuctionRulesQuickView />
                </Section>

                <Section className="pt-0">
                    <StatsRow />
                </Section>
                
            </div>
        </div>
    );
}
