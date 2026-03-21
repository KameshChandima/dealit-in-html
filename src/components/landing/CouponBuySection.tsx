"use client";

import { useRef, useState } from "react";
import { COUPON_PACKAGES, type CouponPackage } from "@/data/couponPackages";
import { isLoggedIn } from "@/lib/api";

function formatLkr(value: number) {
  return `LKR ${value.toLocaleString("en-US")}`;
}

function toneClass(tone: CouponPackage["tone"]) {
  return `tone-${tone}`;
}

export default function CouponBuySection() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(COUPON_PACKAGES.length - 1, idx));
    const card = el.children.item(clamped) as HTMLElement | null;
    if (!card) return;
    const targetLeft = card.offsetLeft - (el.clientWidth - card.clientWidth) / 2;
    const maxLeft = el.scrollWidth - el.clientWidth;
    const nextLeft = Math.max(0, Math.min(maxLeft, targetLeft));
    el.scrollTo({ left: nextLeft, behavior: "smooth" });
    setActiveIndex(clamped);
  };

  const scrollCoupons = (dir: "left" | "right") => {
    const next = dir === "left" ? activeIndex - 1 : activeIndex + 1;
    scrollToIndex(next);
  };

  return (
    <section className="coupon-buy-root">
      <div className="coupon-buy-head">
        <p className="coupon-buy-kicker">COUPON PACKAGES</p>
        <h3>Buy Tokens with Coupon Cards</h3>
        <p>Choose one of the 4 coupon types and load your wallet for bidding.</p>
      </div>

      <div className="coupon-carousel-wrap">
        <button type="button" className="coupon-nav" onClick={() => scrollCoupons("left")} aria-label="Previous coupon">
          ‹
        </button>

        <div
          className="coupon-carousel"
          ref={carouselRef}
          onScroll={() => {
            const el = carouselRef.current;
            if (!el) return;
            const center = el.scrollLeft + el.clientWidth / 2;
            let nearest = 0;
            let nearestDist = Number.POSITIVE_INFINITY;
            Array.from(el.children).forEach((child, idx) => {
              const node = child as HTMLElement;
              const nodeCenter = node.offsetLeft + node.clientWidth / 2;
              const dist = Math.abs(nodeCenter - center);
              if (dist < nearestDist) {
                nearestDist = dist;
                nearest = idx;
              }
            });
            if (nearest !== activeIndex) setActiveIndex(nearest);
          }}
        >
          {COUPON_PACKAGES.map((pkg) => (
            <article key={pkg.id} className={`coupon-card ${toneClass(pkg.tone)}`}>
              <span className="coupon-accent" />

              <div className="coupon-main">
                <div className="coupon-meta-row">
                  <span className="coupon-tier">{pkg.tier}</span>
                  {pkg.badge && <span className="coupon-badge">{pkg.badge}</span>}
                </div>

                <p className="coupon-title">{pkg.name}</p>
                <p className="coupon-sub">{pkg.offerText}</p>
                <p className="coupon-token">{pkg.tokens.toLocaleString("en-US")} TOKENS</p>
                <p className="coupon-price">{formatLkr(pkg.lkr)}</p>

                <button
                  type="button"
                  className="coupon-buy-btn"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      if (isLoggedIn()) {
                        window.dispatchEvent(new CustomEvent("open-wallet-popup"));
                      } else {
                        window.dispatchEvent(new CustomEvent("open-auth-modal", { detail: { mode: "login" } }));
                      }
                    }
                  }}
                >
                  Buy Coupon
                </button>
              </div>

              <aside className="coupon-stub" aria-hidden="true">
                <p className="coupon-stub-tier">{pkg.tier}</p>
                <div className="coupon-stub-barcode" />
              </aside>
            </article>
          ))}
        </div>

        <button type="button" className="coupon-nav" onClick={() => scrollCoupons("right")} aria-label="Next coupon">
          ›
        </button>
      </div>

      <div className="coupon-dots" aria-label="Coupon carousel indicators">
        {COUPON_PACKAGES.map((pkg, idx) => (
          <button
            key={pkg.id}
            type="button"
            className={idx === activeIndex ? "coupon-dot active" : "coupon-dot"}
            onClick={() => scrollToIndex(idx)}
            aria-label={`Go to ${pkg.name}`}
          />
        ))}
      </div>

      <style jsx>{`
        .coupon-buy-root {
          --root-bg: #ffffff;
          --root-border: #e2e8f0;
          --title: #1a2340;
          --muted: #6b7280;
          --nav-bg: #f8fbff;
          --nav-border: #d7e0ee;
          --nav-text: #1a2340;

          border: 1px solid var(--root-border);
          border-radius: 24px;
          background: var(--root-bg);
          padding: 24px;
        }

        .coupon-buy-head h3 {
          margin: 6px 0;
          font-size: 1.4rem;
          color: var(--title);
        }
        .coupon-buy-head p {
          margin: 0;
          color: var(--muted);
          font-size: 0.94rem;
        }
        .coupon-buy-kicker {
          margin: 0;
          color: var(--muted);
          letter-spacing: 0.14em;
          font-size: 0.74rem;
          font-weight: 800;
          text-transform: uppercase;
        }

        .coupon-carousel-wrap {
          margin-top: 18px;
          display: grid;
          grid-template-columns: 40px minmax(0, 1fr) 40px;
          gap: 10px;
          align-items: center;
        }
        .coupon-nav {
          border: 1px solid var(--nav-border);
          background: var(--nav-bg);
          color: var(--nav-text);
          border-radius: 999px;
          width: 34px;
          height: 34px;
          font-size: 1.4rem;
          line-height: 1;
          cursor: pointer;
        }

        .coupon-carousel {
          display: flex;
          gap: 14px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          overscroll-behavior-x: contain;
          scroll-padding-left: 11%;
          scroll-padding-right: 11%;
          padding: 2px 11%;
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .coupon-carousel::-webkit-scrollbar { display: none; }

        .coupon-card {
          flex: 0 0 78%;
          display: grid;
          grid-template-columns: minmax(0, 7fr) minmax(110px, 3fr);
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
          transition: transform 180ms ease, box-shadow 180ms ease;
          scroll-snap-align: center;
        }
        .coupon-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px rgba(0, 0, 0, 0.34);
        }

        .coupon-accent {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 5px;
          border-radius: 16px 0 0 16px;
          background: rgba(255, 255, 255, 0.45);
          z-index: 2;
        }

        .coupon-main {
          min-width: 0;
          padding: 16px 16px 16px 18px;
          color: #fff;
        }
        .coupon-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        .coupon-tier {
          font-size: 0.66rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          font-weight: 800;
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.55);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
          padding: 4px 10px;
        }
        .coupon-badge {
          font-size: 0.65rem;
          font-weight: 700;
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.45);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          padding: 4px 10px;
        }

        .coupon-title {
          margin: 10px 0 2px;
          font-size: 1.2rem;
          font-weight: 700;
          color: #fff;
          line-height: 1.2;
        }
        .coupon-sub {
          margin: 0;
          font-size: 0.82rem;
          color: rgba(255, 255, 255, 0.86);
          line-height: 1.3;
        }
        .coupon-token {
          margin: 12px 0 0;
          font-weight: 800;
          color: #fff;
          font-size: clamp(1.6rem, 3.6vw, 2.3rem);
          line-height: 1.05;
          letter-spacing: -0.01em;
        }
        .coupon-price {
          margin: 8px 0 14px;
          color: rgba(255, 255, 255, 0.92);
          font-size: 0.9rem;
          font-weight: 600;
        }
        .coupon-buy-btn {
          width: 100%;
          border: 1px solid rgba(255, 255, 255, 0.75);
          border-radius: 12px;
          padding: 10px;
          background: #ffffff;
          color: #12384e;
          font-weight: 900;
          cursor: pointer;
        }

        .coupon-stub {
          position: relative;
          background: #fff6e7;
          border-left: 2px dotted rgba(26, 35, 64, 0.28);
          display: grid;
          align-content: center;
          justify-items: center;
          gap: 10px;
          padding: 12px 8px;
        }
        .coupon-stub::before,
        .coupon-stub::after {
          content: "";
          position: absolute;
          left: -10px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--root-bg);
          border: 1px solid rgba(226, 232, 240, 0.9);
        }
        .coupon-stub::before { top: -9px; }
        .coupon-stub::after { bottom: -9px; }

        .coupon-stub-tier {
          margin: 0;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #334155;
        }
        .coupon-stub-barcode {
          width: 48px;
          height: 62px;
          border-radius: 6px;
          border: 1px solid #d8e2ee;
          background:
            repeating-linear-gradient(
              90deg,
              #334155 0 2px,
              transparent 2px 4px,
              #334155 4px 7px,
              transparent 7px 10px
            );
          background-color: #f8fafc;
        }

        .tone-bronze { background: linear-gradient(135deg, #cd2b37, #a91e29); }
        .tone-silver { background: linear-gradient(135deg, #7a8da3, #55657a); }
        .tone-gold { background: linear-gradient(135deg, #ffc529, #f0b40f); }
        .tone-diamond { background: linear-gradient(135deg, #5ba7b3, #4c8e9c); }

        .tone-bronze .coupon-accent { background: #f59e0b; }
        .tone-silver .coupon-accent { background: #94a3b8; }
        .tone-gold .coupon-accent { background: #facc15; }
        .tone-diamond .coupon-accent { background: linear-gradient(180deg, #60a5fa, #7c3aed); }

        .coupon-dots {
          margin-top: 12px;
          display: flex;
          justify-content: center;
          gap: 8px;
        }
        .coupon-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          border: none;
          background: #cbd5e1;
          cursor: pointer;
        }
        .coupon-dot.active {
          width: 22px;
          background: #00c6ae;
        }

        :global(.dark) .coupon-buy-root {
          --root-bg: #0b1322;
          --root-border: rgba(148, 163, 184, 0.28);
          --title: #e6edf9;
          --muted: #a7b4c9;
          --nav-bg: #131f33;
          --nav-border: rgba(148, 163, 184, 0.3);
          --nav-text: #e6edf9;
        }
        :global(.dark) .coupon-buy-head h3 { color: var(--title); }
        :global(.dark) .coupon-tier {
          color: #e6edf9;
          border-color: rgba(255, 255, 255, 0.5);
          background: rgba(255, 255, 255, 0.14);
        }
        :global(.dark) .coupon-badge {
          color: #f8fbff;
          border-color: rgba(255, 255, 255, 0.45);
          background: rgba(255, 255, 255, 0.12);
        }
        :global(.dark) .coupon-buy-btn {
          background: #ffffff;
          color: #14324c;
          border-color: rgba(255, 255, 255, 0.7);
        }
        :global(.dark) .coupon-dot { background: #4b5563; }
        :global(.dark) .coupon-dot.active { background: #2dd4bf; }
        :global(.dark) .coupon-stub {
          background: #f1ebdd;
          border-left-color: rgba(26, 35, 64, 0.35);
        }
        :global(.dark) .coupon-stub::before,
        :global(.dark) .coupon-stub::after {
          background: #0b1322;
          border-color: rgba(148, 163, 184, 0.35);
        }

        @media (max-width: 1200px) {
          .coupon-card { flex-basis: 84%; }
          .coupon-carousel {
            padding-left: 8%;
            padding-right: 8%;
            scroll-padding-left: 8%;
            scroll-padding-right: 8%;
          }
        }
        @media (max-width: 700px) {
          .coupon-carousel-wrap { grid-template-columns: minmax(0, 1fr); }
          .coupon-nav { display: none; }
          .coupon-card {
            flex-basis: 100%;
            grid-template-columns: minmax(0, 7fr) minmax(100px, 3fr);
          }
          .coupon-carousel {
            padding-left: 0;
            padding-right: 0;
            scroll-padding-left: 0;
            scroll-padding-right: 0;
          }
          .coupon-buy-root { padding: 16px; }
          .coupon-main { padding: 16px; }
          .coupon-title { font-size: 1.25rem; }
          .coupon-sub { font-size: 0.8rem; }
          .coupon-token { font-size: 1.75rem; }
          .coupon-price { font-size: 0.95rem; margin-bottom: 12px; }
          .coupon-buy-btn { padding: 10px; border-radius: 12px; }
          .coupon-tier,
          .coupon-badge { font-size: 0.56rem; padding: 3px 8px; }
          .coupon-stub { padding: 12px 8px; gap: 10px; }
          .coupon-stub-tier { font-size: 0.7rem; }
          .coupon-stub-barcode { width: 44px; height: 58px; }
        }
      `}</style>
    </section>
  );
}
