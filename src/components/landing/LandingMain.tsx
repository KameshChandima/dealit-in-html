

"use client";

import { useMemo, useRef, useState } from "react";

import ImageZoom from "./ImageZoom";
import HeroSection from "./HeroSection";
import LiveLots, { Item } from "./LiveLots";
import StatsRow from "./StatsRow";

const items: Item[] = [
    {
        id: "AUC-201",
        title: "TAG Heuer Carrera",
        subtitle: "Tourbillon Extreme Sport",
        price: "LKR 2,850,000",
        tag: "Hot",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/TAGHeuerCarreraChronographTourbillonExtremeSportTH-CarbonspringLimitedEditionWatchCBU5091.FT63054_large.png?v=1756978044",
    },
    {
        id: "AUC-202",
        title: "Panerai Submersible",
        subtitle: "S Brabus Limited Edition",
        price: "LKR 3,250,000",
        tag: "Limited",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    },
    {
        id: "AUC-203",
        title: "3144.1HV",
        subtitle: "Microshot Edition",
        price: "LKR 1,950,000",
        tag: "Featured",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
    },
    {
        id: "AUC-204",
        title: "Ball Roadmaster",
        subtitle: "GMT Limited Edition",
        price: "LKR 1,150,000",
        tag: "New",
        image:
            "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
        href:
            "https://www.jurawatches.co.uk/products/ball-watch-company-roadmaster-gmt-limited-edition-dg3030b-s1cj-be",
    },
    {
        id: "AUC-205",
        title: "Skeltec",
        subtitle: "Rose Gold",
        price: "LKR 1,450,000",
        tag: "Bid Now",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    },
    {
        id: "AUC-206",
        title: "Space Timer",
        subtitle: "Jupiter Edition",
        price: "LKR 980,000",
        tag: "Bid Now",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
    },
];

export default function LandingMain() {
    const [active, setActive] = useState(0);
    const current = useMemo(() => items[active], [active]);

    // Zoom control WITHOUT flicker (delay close)
    const [zoomSrc, setZoomSrc] = useState<string | null>(null);
    const [zoomOpen, setZoomOpen] = useState(false);
    const closeTimer = useRef<number | null>(null);

    const openZoom = (src: string) => {
        if (closeTimer.current) window.clearTimeout(closeTimer.current);
        setZoomSrc(src);
        setZoomOpen(true);
    };

    const closeZoom = () => {
        if (closeTimer.current) window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => {
            setZoomOpen(false);
            setZoomSrc(null);
        }, 140);
    };

    const prev = () => setActive((p) => (p - 1 + items.length) % items.length);
    const next = () => setActive((p) => (p + 1) % items.length);

    return (
        <>
            {/* Zoom overlay */}
            <ImageZoom src={zoomSrc} open={zoomOpen} />

            {/* main hero */}
            <HeroSection
                current={current}
                active={active}
                total={items.length}
                onPrev={prev}
                onNext={next}
            />

            {/* stats */}
            <div className="px-6 pb-2 sm:px-8">
                <StatsRow />
            </div>

            {/* live lots */}
            <div className="px-6 pb-10 sm:px-8">
                <LiveLots
                    items={items}
                    activeIndex={active}
                    onSelect={setActive}
                />
            </div>
        </>
    );
}



