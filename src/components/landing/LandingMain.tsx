"use client";

import { useMemo, useState } from "react";

import HeroSection from "./HeroSection";
import Testimonials from "./Testimonials";
import LiveLots, { Item } from "./LiveLots";
import StatsRow from "./StatsRow";
import BidActivityFeed from "./BidActivityFeed";
import AuctionRulesQuickView from "./AuctionRulesQuickView";
import WinningMomentsCarousel from "./WinningMomentsCarousel";
import HowBiddingWorks from "./HowBiddingWorks";
import CallToActionBanner from "./CallToActionBanner";
import AuctioneerMessages from "./AuctioneerMessages";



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

// stable future endAt per id
function seededEndAt(id: string, baseNow: number) {
    const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    const minutes = 18 + (seed % 47); // 18..64 mins
    return new Date(baseNow + minutes * 60_000);
}

function Section({ children }: { children: React.ReactNode }) {
    return <section className="relative px-4 sm:px-6 lg:px-6">{children}</section>;
}


export default function LandingMain() {
    const [active, setActive] = useState(0);

    const items: Item[] = useMemo(() => {
        const baseNow = Date.now();
        return BASE_ITEMS.map((x) => ({
            ...x,
            endAt: seededEndAt(x.id, baseNow),
        }));
    }, []);

    const current = useMemo(() => items[active], [items, active]);

    const prev = () => setActive((p) => (p - 1 + items.length) % items.length);
    const next = () => setActive((p) => (p + 1) % items.length);

    return (
        <div className="relative space-y-10 sm:space-y-10 lg:space-y-14 pb-10 sm:pb-12">
            <HeroSection
                current={current}
                active={active}
                total={items.length}
                onPrev={prev}
                onNext={next}
            />

            <Section>
                <HowBiddingWorks />
            </Section>

            <Section>
                <CallToActionBanner stickyOnDesktop />
            </Section>

            <Section>
                <BidActivityFeed basePrice={current.price} />
            </Section>

            <Section>
                <StatsRow />
            </Section>

            <Section>
                <WinningMomentsCarousel />
            </Section>

            <Section>
                <Testimonials />
            </Section>

            <Section>
                <AuctioneerMessages />
            </Section>

            <Section>
                <LiveLots items={items} activeIndex={active} onSelect={setActive} />
            </Section>

            <Section>
                <AuctionRulesQuickView />
            </Section>
        </div>
    );
}
