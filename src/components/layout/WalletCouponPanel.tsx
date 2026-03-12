"use client";

import { useMemo, useState } from "react";
import { COUPON_PACKAGES, type CouponTone } from "@/data/couponPackages";

type WalletTab = "my" | "redeem" | "history";

type Coupon = {
  id: string;
  code: string;
  packageName: string;
  prefix: string;
  tone: CouponTone;
  lkr: number;
  tokens: number;
  status: "Active" | "Used";
  createdAt: string;
  redeemedAt?: string;
};

type Tx = {
  id: string;
  label: string;
  kind: "purchase" | "redeem" | "debit";
  at: string;
  tokenChange: number;
  lkrAmount?: number;
};

const TOKEN_RATE_LKR = 1000;
const TOKEN_RATE_TOKENS = 300;

const PRELOADED_COUPONS: Coupon[] = [
  {
    id: "c-1",
    code: "SLV-AB9Q-L2M7",
    packageName: "Silver Plus",
    prefix: "SLV",
    tone: "silver",
    lkr: 2500,
    tokens: 800,
    status: "Active",
    createdAt: "2026-02-20T09:10:00.000Z",
  },
  {
    id: "c-2",
    code: "GLD-P7KD-1N4X",
    packageName: "Gold Pro",
    prefix: "GLD",
    tone: "gold",
    lkr: 5000,
    tokens: 1800,
    status: "Used",
    createdAt: "2026-02-17T08:30:00.000Z",
    redeemedAt: "2026-02-17T08:45:00.000Z",
  },
];

const PRELOADED_HISTORY: Tx[] = [
  { id: "t-1", label: "Coupon Purchase • Silver Plus", kind: "purchase", at: "2026-02-20T09:10:00.000Z", tokenChange: 0, lkrAmount: 2500 },
  { id: "t-2", label: "Coupon Redeemed • Gold Pro", kind: "redeem", at: "2026-02-17T08:45:00.000Z", tokenChange: 1800, lkrAmount: 5000 },
  { id: "t-3", label: "Auction Listing Fee", kind: "debit", at: "2026-02-22T14:05:00.000Z", tokenChange: -120 },
  { id: "t-4", label: "Bid Placement Fee", kind: "debit", at: "2026-02-23T10:34:00.000Z", tokenChange: -65 },
];

function formatLkr(value: number) {
  return `LKR ${value.toLocaleString("en-US")}`;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return {
    date: new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(date),
    time: new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).format(date),
  };
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function tokenToLkr(tokens: number) {
  return Math.round((tokens / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}

function couponValidUntil(createdAt: string) {
  return new Date(new Date(createdAt).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
}

function makeId(prefix: string) {
  return `${prefix}-${new Date().getTime()}-${Math.floor(Math.random() * 1000)}`;
}

export default function WalletCouponPanel() {
  const [activeTab, setActiveTab] = useState<WalletTab>("my");
  const [balance, setBalance] = useState(1915);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);
  const [redeemInput, setRedeemInput] = useState("");
  const [toast, setToast] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const sortedCoupons = useMemo(
    () => [...coupons].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [coupons],
  );

  const activeCoupons = sortedCoupons.filter((coupon) => coupon.status === "Active");
  const packageCount = COUPON_PACKAGES.length;

  function addTx(tx: Tx) {
    setHistory((prev) => [tx, ...prev]);
  }

  function redeemCoupon() {
    const code = redeemInput.trim().toUpperCase();
    if (!code) {
      setToast({ kind: "error", message: "Enter a coupon code to redeem." });
      return;
    }

    const target = coupons.find((c) => c.code === code);
    if (!target) {
      setToast({ kind: "error", message: "Invalid coupon code." });
      return;
    }
    if (target.status === "Used") {
      setToast({ kind: "error", message: "This coupon is already used." });
      return;
    }

    const nowIso = new Date().toISOString();
    setCoupons((prev) => prev.map((coupon) => (coupon.code === code ? { ...coupon, status: "Used", redeemedAt: nowIso } : coupon)));
    setBalance((prev) => prev + target.tokens);
    addTx({ id: makeId("t"), label: `Coupon Redeemed • ${target.packageName}`, kind: "redeem", at: nowIso, tokenChange: target.tokens, lkrAmount: target.lkr });
    setRedeemInput("");
    setToast({ kind: "success", message: `Redeemed: +${target.tokens} tokens` });
  }

  return (
    <div className="wallet-panel-root">
      <div className="wallet-panel-header">
        <p className="wallet-kicker">WALLET COUPONS</p>
        <p className="wallet-sub">Manage purchased coupons and redeem codes</p>
      </div>

      <section className="wallet-balance-card">
        <div>
          <p className="wallet-label">TOKEN BALANCE</p>
          <p className="wallet-mono wallet-balance-value">{balance.toLocaleString("en-US")} TOKENS</p>
        </div>
        <div>
          <p className="wallet-label">LKR EQUIVALENT</p>
          <p className="wallet-mono wallet-metric-value">{formatLkr(tokenToLkr(balance))}</p>
        </div>
        <div>
          <p className="wallet-label">ACTIVE COUPONS</p>
          <p className="wallet-mono wallet-metric-value">{activeCoupons.length}</p>
        </div>
      </section>

      <section className="wallet-tabs-wrap">
        <div className="wallet-tabs" role="tablist" aria-label="Wallet tabs">
          <button className={activeTab === "my" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("my")} type="button">My Coupons</button>
          <button className={activeTab === "redeem" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("redeem")} type="button">Redeem</button>
          <button className={activeTab === "history" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("history")} type="button">History</button>
        </div>

        <div className="wallet-landing-cta">
          <p>Need more tokens? Browse all {packageCount} coupon packages on landing page.</p>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("wallet-open-landing-coupons"));
              }
            }}
          >
            Buy Coupons →
          </button>
        </div>

        {activeTab === "my" && (
          <div className="wallet-panel">
            <p className="wallet-section-head">PURCHASED COUPONS</p>
            {sortedCoupons.length === 0 && <p className="wallet-subtle">No purchased coupons yet.</p>}
            {sortedCoupons.map((coupon) => (
              <article key={coupon.id} className={`wallet-coupon-ticket tone-${coupon.tone} ${coupon.status === "Used" ? "is-used" : "is-active"}`}>
                <div className="wallet-ticket-thumb" />
                <div className="wallet-ticket-info">
                  <p className="wallet-ticket-title">{coupon.packageName}</p>
                  <p className="wallet-ticket-meta wallet-mono">{coupon.code}</p>
                  <p className="wallet-ticket-meta">Valid until {formatShortDate(couponValidUntil(coupon.createdAt))}</p>
                </div>
                <div className="wallet-ticket-value-col">
                  <p className="wallet-mono wallet-ticket-lkr">{formatLkr(coupon.lkr)}</p>
                  <p className="wallet-mono wallet-ticket-tokens">{coupon.tokens.toLocaleString("en-US")} TOKENS</p>
                </div>
                {coupon.status === "Used" && <span className="wallet-used-stamp">USED</span>}
              </article>
            ))}
          </div>
        )}

        {activeTab === "redeem" && (
          <div>
            <div className="wallet-redeem-box">
              <p className="wallet-section-head">REDEEM COUPON CODE</p>
              <div className="wallet-redeem-row">
                <input value={redeemInput} onChange={(e) => setRedeemInput(e.target.value.toUpperCase())} placeholder="Enter code (e.g. GLD-XKQP-7R2M)" className="wallet-redeem-input wallet-mono" />
                <button onClick={redeemCoupon} className="wallet-redeem-btn" type="button">Redeem</button>
              </div>
            </div>

            <div className="wallet-panel">
              <p className="wallet-section-head">AVAILABLE TO REDEEM</p>
              {activeCoupons.length === 0 && <p className="wallet-subtle">No active coupons available.</p>}
              {activeCoupons.map((coupon) => (
                <button key={coupon.id} className={`wallet-coupon-ticket tone-${coupon.tone} is-active`} onClick={() => setRedeemInput(coupon.code)} type="button">
                  <div className="wallet-ticket-thumb" />
                  <div className="wallet-ticket-info">
                    <p className="wallet-ticket-title">{coupon.packageName}</p>
                    <p className="wallet-ticket-meta wallet-mono">{coupon.code}</p>
                    <p className="wallet-ticket-meta">Tap to autofill code</p>
                  </div>
                  <div className="wallet-ticket-value-col">
                    <p className="wallet-mono wallet-ticket-lkr">{formatLkr(coupon.lkr)}</p>
                    <p className="wallet-mono wallet-ticket-tokens">{coupon.tokens.toLocaleString("en-US")} TOKENS</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="wallet-panel">
            <p className="wallet-section-head">TRANSACTION HISTORY</p>
            <div className="wallet-history-head wallet-mono"><span>Label</span><span>Date</span><span>Time</span><span>Tokens</span><span>LKR</span></div>
            {history.map((tx) => {
              const dt = formatDateTime(tx.at);
              const tokenColor = tx.tokenChange > 0 ? "#00A77A" : tx.tokenChange < 0 ? "#E55454" : "#8A94A6";
              const signed = tx.tokenChange > 0 ? `+${tx.tokenChange}` : `${tx.tokenChange}`;
              return (
                <div key={tx.id} className="wallet-history-row wallet-mono">
                  <span className="wallet-label-text">{tx.label}</span>
                  <span>{dt.date}</span>
                  <span>{dt.time}</span>
                  <span style={{ color: tokenColor }}>{signed}</span>
                  <span>{typeof tx.lkrAmount === "number" ? formatLkr(tx.lkrAmount) : "—"}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {toast && <div className={toast.kind === "success" ? "wallet-toast success" : "wallet-toast error"}>{toast.message}</div>}

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap");

        .wallet-panel-root {
          --bg: #ffffff;
          --surface: #f5f7fa;
          --surface-soft: #eef2f7;
          --text: #1a2340;
          --muted: #6b7280;
          --line: #e2e8f0;
          --action: #00c6ae;
          --panel-bg: #ffffff;
          --card-bg: linear-gradient(135deg, #eef6ff 0%, #f0fdf9 100%);
          --cta-bg: #f8fffd;
          --cta-border: #d5ebe7;
          --cta-text: #0f4f4a;
          --tab-active-bg: #e7fbf8;
          --tab-active-border: #b5efe7;
          --tab-active-text: #08766a;
          --ticket-bg: #ffffff;
          --ticket-thumb-bg: linear-gradient(145deg, #dbe6f2, #f5f7fb);
          --ticket-thumb-inner-bg: linear-gradient(145deg, #e9f1fb, #f8fbff);
          --ticket-thumb-border: #dce5f0;
          --ticket-sep: #d5dde9;
          --ticket-value-bg: #f9fbfd;
          --ticket-lkr: #334155;
          --row-bg: #fdfefe;
          --input-bg: #ffffff;

          border: 1px solid var(--line);
          border-radius: 20px;
          background: var(--bg);
          color: var(--text);
          padding: 24px;
          font-family: "Sora", sans-serif;
        }
        :global(.dark) .wallet-panel-root {
          --bg: #0b111a;
          --surface: #0f172a;
          --surface-soft: #0b1220;
          --text: #e2e8f0;
          --muted: #94a3b8;
          --line: #1f2937;
          --action: #2dd4bf;
          --panel-bg: #0f172a;
          --card-bg: linear-gradient(135deg, #0b1b2d 0%, #0b1f1a 100%);
          --cta-bg: #0b1b1a;
          --cta-border: #134e4a;
          --cta-text: #9fe7dc;
          --tab-active-bg: #0f2f2b;
          --tab-active-border: #1c5f58;
          --tab-active-text: #74f0e1;
          --ticket-bg: #0f172a;
          --ticket-thumb-bg: linear-gradient(145deg, #1f2a3a, #121826);
          --ticket-thumb-inner-bg: linear-gradient(145deg, #1a2535, #0f172a);
          --ticket-thumb-border: #1f2a3a;
          --ticket-sep: #223044;
          --ticket-value-bg: #0b1220;
          --ticket-lkr: #cbd5f5;
          --row-bg: #0b1220;
          --input-bg: #0b1220;
        }

        .wallet-mono { font-family: "DM Mono", monospace; }
        .wallet-panel-header { margin-bottom: 20px; }
        .wallet-kicker {
          margin: 0;
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .wallet-sub { margin: 8px 0 0; font-size: 0.95rem; color: var(--muted); }

        .wallet-balance-card {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          border: 1px solid var(--line);
          border-radius: 16px;
          background: var(--card-bg);
          padding: 24px;
        }
        .wallet-label {
          margin: 0;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .wallet-balance-value { margin: 8px 0 0; font-size: 1.35rem; font-weight: 800; color: var(--text); }
        .wallet-metric-value { margin: 8px 0 0; font-size: 1.02rem; font-weight: 700; color: var(--text); }

        .wallet-tabs-wrap {
          margin-top: 20px;
          border: 1px solid var(--line);
          border-radius: 16px;
          background: var(--surface);
          padding: 24px;
        }
        .wallet-tabs {
          display: inline-flex;
          gap: 8px;
          padding: 6px;
          border: 1px solid var(--line);
          border-radius: 999px;
          background: var(--surface-soft);
          margin-bottom: 18px;
        }
        .wallet-tab {
          border: 1px solid transparent;
          background: transparent;
          color: var(--muted);
          padding: 10px 18px;
          border-radius: 999px;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
        }
        .wallet-tab.active {
          border-color: var(--tab-active-border);
          background: var(--tab-active-bg);
          color: var(--tab-active-text);
        }

        .wallet-landing-cta {
          border: 1px solid var(--cta-border);
          background: var(--cta-bg);
          border-radius: 14px;
          padding: 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .wallet-landing-cta p {
          margin: 0;
          font-size: 0.84rem;
          color: var(--cta-text);
          font-weight: 600;
        }
        .wallet-landing-cta button {
          border: 1px solid #00b9a3;
          border-radius: 10px;
          padding: 8px 12px;
          color: #fff;
          font-weight: 700;
          background: linear-gradient(135deg, #00c6ae, #05d2c5);
          cursor: pointer;
          white-space: nowrap;
        }

        .wallet-panel {
          border: 1px solid var(--line);
          border-radius: 14px;
          background: var(--panel-bg);
          padding: 24px;
        }
        .wallet-section-head {
          margin: 0 0 12px;
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .wallet-subtle { margin: 0; color: var(--muted); font-size: 0.84rem; }

        .wallet-coupon-ticket {
          width: 100%;
          margin-top: 10px;
          border: 1px solid var(--line);
          border-radius: 14px;
          background: var(--ticket-bg);
          padding: 0;
          display: grid;
          grid-template-columns: 92px minmax(0, 1fr) 190px;
          overflow: hidden;
          text-align: left;
          position: relative;
          box-shadow: 0 8px 18px rgba(26, 35, 64, 0.08);
          color: inherit;
        }
        .wallet-ticket-thumb {
          background: var(--ticket-thumb-bg);
          border-right: 1px solid var(--line);
          position: relative;
        }
        .wallet-ticket-thumb::before {
          content: "";
          position: absolute;
          inset: 14px;
          border-radius: 10px;
          background: var(--ticket-thumb-inner-bg);
          border: 1px solid var(--ticket-thumb-border);
        }
        .wallet-ticket-info {
          padding: 18px;
          border-right: 2px dashed var(--ticket-sep);
        }
        .wallet-ticket-value-col {
          padding: 18px;
          display: grid;
          align-content: center;
          gap: 5px;
          background: var(--ticket-value-bg);
        }
        .wallet-ticket-title {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: var(--text);
        }
        .wallet-ticket-meta {
          margin: 6px 0 0;
          font-size: 0.8rem;
          color: var(--muted);
        }
        .wallet-ticket-lkr { margin: 0; font-size: 0.86rem; color: var(--ticket-lkr); }
        .wallet-ticket-tokens { margin: 0; font-size: 1rem; color: var(--text); font-weight: 800; }

        .wallet-coupon-ticket.is-active {
          border-color: #9ee9df;
          box-shadow: 0 0 0 3px rgba(0, 198, 174, 0.12), 0 10px 20px rgba(17, 24, 39, 0.08);
        }
        .wallet-coupon-ticket.is-used {
          filter: grayscale(0.35);
          opacity: 0.88;
        }
        .wallet-used-stamp {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          font-size: 1.05rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: rgba(220, 38, 38, 0.76);
          transform: rotate(-16deg);
          pointer-events: none;
        }

        .tone-bronze .wallet-ticket-thumb::before { background: linear-gradient(145deg, #fff3df, #ffe6bf); }
        .tone-silver .wallet-ticket-thumb::before { background: linear-gradient(145deg, #eef2f7, #dde5ef); }
        .tone-gold .wallet-ticket-thumb::before { background: linear-gradient(145deg, #fff8dd, #ffefad); }
        .tone-diamond .wallet-ticket-thumb::before { background: linear-gradient(145deg, #e4f0ff, #cfe3ff); }

        .wallet-redeem-box {
          border: 1px solid var(--line);
          border-radius: 14px;
          background: var(--panel-bg);
          padding: 24px;
          margin-bottom: 14px;
        }
        .wallet-redeem-row {
          display: grid;
          grid-template-columns: 1fr 130px;
          gap: 10px;
        }
        .wallet-redeem-input {
          width: 100%;
          border: 1px solid var(--line);
          background: var(--input-bg);
          color: var(--text);
          border-radius: 12px;
          padding: 11px 12px;
          outline: none;
          font-size: 0.82rem;
        }
        .wallet-redeem-btn {
          border: 1px solid #00bca5;
          border-radius: 12px;
          color: #fff;
          font-weight: 800;
          background: linear-gradient(135deg, #00c6ae, #05d2c5);
          cursor: pointer;
        }

        .wallet-history-head,
        .wallet-history-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 0.7fr 0.9fr;
          gap: 8px;
          align-items: center;
        }
        .wallet-history-head { color: var(--muted); font-size: 0.72rem; margin-bottom: 6px; }
        .wallet-history-row {
          border: 1px solid var(--line);
          border-radius: 10px;
          padding: 10px;
          margin-top: 7px;
          color: var(--text);
          font-size: 0.75rem;
          background: var(--row-bg);
        }
        .wallet-label-text { color: var(--text); font-size: 0.8rem; }

        .wallet-toast {
          position: fixed;
          left: 50%;
          bottom: 16px;
          transform: translateX(-50%);
          z-index: 10001;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 0.8rem;
          color: #fff;
        }
        .wallet-toast.success { background: #0f9d7f; }
        .wallet-toast.error { background: #dc2626; }

        @media (max-width: 1100px) {
          .wallet-balance-card { grid-template-columns: 1fr; }
          .wallet-coupon-ticket { grid-template-columns: 80px minmax(0, 1fr) 150px; }
        }
        @media (max-width: 820px) {
          .wallet-landing-cta {
            flex-direction: column;
            align-items: flex-start;
          }
          .wallet-coupon-ticket { grid-template-columns: 1fr; }
          .wallet-ticket-info {
            border-right: none;
            border-bottom: 2px dashed #d5dde9;
          }
          .wallet-ticket-thumb { height: 84px; border-right: none; border-bottom: 1px solid #d8e0ec; }
          .wallet-ticket-value-col { background: #fff; }
          .wallet-redeem-row { grid-template-columns: 1fr; }
          .wallet-history-head { display: none; }
          .wallet-history-row { grid-template-columns: 1fr; gap: 4px; }
        }
        @media (max-width: 700px) {
          .wallet-panel-root,
          .wallet-tabs-wrap,
          .wallet-panel,
          .wallet-redeem-box,
          .wallet-balance-card,
          .wallet-ticket-info,
          .wallet-ticket-value-col { padding: 16px; }
        }
      `}</style>
    </div>
  );
}
