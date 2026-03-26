"use client";

import { useState } from "react";
import { useTokenBalance } from "@/lib/tokenBalance";

type WalletTab = "buy" | "redeem" | "history";

type CouponPackage = {
  id: string;
  name: string;
  icon: string;
  lkr: number;
  tokens: number;
  prefix: "BRZ" | "SLV" | "GLD" | "DMD";
  badge?: string;
};

type Coupon = {
  id: string;
  code: string;
  packageName: string;
  prefix: CouponPackage["prefix"];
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

const COUPON_PACKAGES: CouponPackage[] = [
  { id: "bronze", name: "Bronze", icon: "🎟️", lkr: 1000, tokens: 300, prefix: "BRZ" },
  { id: "silver", name: "Silver", icon: "🎫", lkr: 2500, tokens: 800, prefix: "SLV", badge: "Small Bonus" },
  { id: "gold", name: "Gold", icon: "🏷️", lkr: 5000, tokens: 1800, prefix: "GLD", badge: "Popular" },
  { id: "diamond", name: "Diamond", icon: "💎", lkr: 10000, tokens: 4000, prefix: "DMD", badge: "Best Value" },
];

const PRELOADED_COUPONS: Coupon[] = [
  {
    id: "c-1",
    code: "SLV-AB9Q-L2M7",
    packageName: "Silver",
    prefix: "SLV",
    lkr: 2500,
    tokens: 800,
    status: "Active",
    createdAt: "2026-02-20T09:10:00.000Z",
  },
  {
    id: "c-2",
    code: "BRZ-P7KD-1N4X",
    packageName: "Bronze",
    prefix: "BRZ",
    lkr: 1000,
    tokens: 300,
    status: "Used",
    createdAt: "2026-02-17T08:30:00.000Z",
    redeemedAt: "2026-02-17T08:45:00.000Z",
  },
];

const PRELOADED_HISTORY: Tx[] = [
  {
    id: "t-1",
    label: "Coupon Purchase • Silver",
    kind: "purchase",
    at: "2026-02-20T09:10:00.000Z",
    tokenChange: 0,
    lkrAmount: 2500,
  },
  {
    id: "t-2",
    label: "Coupon Redeemed • Bronze",
    kind: "redeem",
    at: "2026-02-17T08:45:00.000Z",
    tokenChange: 300,
    lkrAmount: 1000,
  },
  {
    id: "t-3",
    label: "Auction Listing Fee",
    kind: "debit",
    at: "2026-02-22T14:05:00.000Z",
    tokenChange: -120,
  },
  {
    id: "t-4",
    label: "Bid Placement Fee",
    kind: "debit",
    at: "2026-02-23T10:34:00.000Z",
    tokenChange: -65,
  },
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

function tokenToLkr(tokens: number) {
  return Math.round((tokens / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}

function randomBlock(length: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function createCouponCode(prefix: CouponPackage["prefix"]) {
  return `${prefix}-${randomBlock(4)}-${randomBlock(4)}`;
}

function makeId(prefix: string) {
  return `${prefix}-${new Date().getTime()}-${Math.floor(Math.random() * 1000)}`;
}

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<WalletTab>("buy");
  const { balance, adjustBalance } = useTokenBalance();
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);
  const [redeemInput, setRedeemInput] = useState("");
  const [toast, setToast] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [toastTimer, setToastTimer] = useState<number | null>(null);

  const unusedCoupons = coupons.filter((c) => c.status === "Active");

  function showToast(kind: "success" | "error", message: string) {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    setToast({ kind, message });
    const id = window.setTimeout(() => setToast(null), 2600);
    setToastTimer(id);
  }

  function addTx(tx: Tx) {
    setHistory((prev) => [tx, ...prev]);
  }

  function buyCoupon(pkg: CouponPackage) {
    let code = createCouponCode(pkg.prefix);
    const existing = new Set(coupons.map((c) => c.code));
    while (existing.has(code)) {
      code = createCouponCode(pkg.prefix);
    }

    const nowIso = new Date().toISOString();
    const newCoupon: Coupon = {
      id: makeId("c"),
      code,
      packageName: pkg.name,
      prefix: pkg.prefix,
      lkr: pkg.lkr,
      tokens: pkg.tokens,
      status: "Active",
      createdAt: nowIso,
    };

    setCoupons((prev) => [newCoupon, ...prev]);

    addTx({
      id: makeId("t"),
      label: `Coupon Purchase • ${pkg.name}`,
      kind: "purchase",
      at: nowIso,
      tokenChange: 0,
      lkrAmount: pkg.lkr,
    });

    showToast("success", `Coupon purchased: ${code}`);
  }

  function redeemCoupon() {
    const code = redeemInput.trim().toUpperCase();
    if (!code) {
      showToast("error", "Enter a coupon code to redeem.");
      return;
    }

    const target = coupons.find((c) => c.code === code);
    if (!target) {
      showToast("error", "Invalid coupon code.");
      return;
    }
    if (target.status === "Used") {
      showToast("error", "This coupon code has already been used.");
      return;
    }

    const nowIso = new Date().toISOString();

    setCoupons((prev) =>
      prev.map((c) =>
        c.code === code
          ? {
              ...c,
              status: "Used",
              redeemedAt: nowIso,
            }
          : c,
      ),
    );

    adjustBalance(target.tokens);

    addTx({
      id: makeId("t"),
      label: `Coupon Redeemed • ${target.packageName}`,
      kind: "redeem",
      at: nowIso,
      tokenChange: target.tokens,
      lkrAmount: target.lkr,
    });

    setRedeemInput("");
    showToast("success", `Redeemed successfully. +${target.tokens} tokens added.`);
  }

  return (
    <div className="wallet-root">
      <div className="grain-layer" />
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="orb orb-three" />

      <main className="wallet-shell">
        <header className="wallet-header">
          <p className="kicker">REGISTERED USER WALLET</p>
          <h1>Wallet Service</h1>
          <p className="subtle">Coupon System: Buy Coupon → Redeem Code → Get Tokens</p>
        </header>

        <section className="balance-card">
          <div>
            <p className="label">Token Balance</p>
            <p className="mono balance-value">{balance.toLocaleString("en-US")} TOKENS</p>
          </div>
          <div>
            <p className="label">LKR Equivalent</p>
            <p className="mono metric-value">{formatLkr(tokenToLkr(balance))}</p>
          </div>
          <div>
            <p className="label">Unused Coupons</p>
            <p className="mono metric-value">{unusedCoupons.length}</p>
          </div>
          <div className="active-badge">ACTIVE</div>
        </section>

        <section className="tabs-wrap">
          <div className="tabs">
            <button className={activeTab === "buy" ? "tab active" : "tab"} onClick={() => setActiveTab("buy")} type="button">Buy Coupons</button>
            <button className={activeTab === "redeem" ? "tab active" : "tab"} onClick={() => setActiveTab("redeem")} type="button">Redeem</button>
            <button className={activeTab === "history" ? "tab active" : "tab"} onClick={() => setActiveTab("history")} type="button">History</button>
          </div>

          {activeTab === "buy" && (
            <div>
              <div className="package-grid">
                {COUPON_PACKAGES.map((pkg) => (
                  <article key={pkg.id} className="package-card">
                    <div className="title-row">
                      <p className="pkg-title">{pkg.icon} {pkg.name}</p>
                      <span className="prefix-chip">{pkg.prefix}</span>
                    </div>
                    <p className="mono price-row">{formatLkr(pkg.lkr)} → {pkg.tokens.toLocaleString("en-US")} tokens</p>
                    {pkg.badge && <p className="bonus-badge">{pkg.badge}</p>}
                    <button className="buy-btn" onClick={() => buyCoupon(pkg)} type="button">Buy Coupon</button>
                  </article>
                ))}
              </div>

              <div className="panel">
                <p className="panel-title">My Coupons</p>
                {coupons.length === 0 && <p className="subtle">No coupons yet.</p>}
                {coupons.map((coupon) => (
                  <div key={coupon.id} className="coupon-row">
                    <div>
                      <p className="mono code">{coupon.code}</p>
                      <p className="subtle">{coupon.packageName} • {formatLkr(coupon.lkr)} • {coupon.tokens} tokens</p>
                    </div>
                    <span className={coupon.status === "Active" ? "status active" : "status used"}>{coupon.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "redeem" && (
            <div>
              <div className="redeem-box">
                <p className="panel-title">Redeem Coupon Code</p>
                <div className="redeem-row">
                  <input
                    value={redeemInput}
                    onChange={(e) => setRedeemInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. GLD-XKQP-7R2M)"
                    className="redeem-input mono"
                  />
                  <button onClick={redeemCoupon} className="redeem-btn" type="button">Redeem</button>
                </div>
              </div>

              <div className="panel">
                <p className="panel-title">Active Coupons (click to auto-fill)</p>
                {unusedCoupons.length === 0 && <p className="subtle">No active coupons available.</p>}
                {unusedCoupons.map((coupon) => (
                  <button
                    key={coupon.id}
                    className="active-coupon-btn"
                    onClick={() => setRedeemInput(coupon.code)}
                    type="button"
                  >
                    <span className="mono">{coupon.code}</span>
                    <span>{coupon.tokens} tokens</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="panel">
              <p className="panel-title">Transactions</p>
              <div className="history-head mono">
                <span>Label</span>
                <span>Date</span>
                <span>Time</span>
                <span>Tokens</span>
                <span>LKR</span>
              </div>
              {history.map((tx) => {
                const dt = formatDateTime(tx.at);
                const tokenColor = tx.tokenChange > 0 ? "#21d07a" : tx.tokenChange < 0 ? "#ff6b6b" : "#f3c969";
                const signed = tx.tokenChange > 0 ? `+${tx.tokenChange}` : `${tx.tokenChange}`;
                return (
                  <div key={tx.id} className="history-row mono">
                    <span className="label-text">{tx.label}</span>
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
      </main>

      {toast && (
        <div className={toast.kind === "success" ? "toast success" : "toast error"}>{toast.message}</div>
      )}

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap");

        .wallet-root {
          position: relative;
          min-height: 100vh;
          background: #07090f;
          color: #e8ecf5;
          font-family: "Sora", sans-serif;
          overflow: hidden;
        }

        .grain-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          opacity: 0.16;
          background-image: radial-gradient(rgba(255, 255, 255, 0.18) 0.5px, transparent 0.5px);
          background-size: 3px 3px;
          mix-blend-mode: soft-light;
          z-index: 0;
        }

        .orb {
          position: fixed;
          border-radius: 999px;
          filter: blur(60px);
          z-index: 0;
          pointer-events: none;
        }

        .orb-one {
          width: 280px;
          height: 280px;
          background: rgba(95, 122, 255, 0.25);
          top: -80px;
          left: -60px;
        }

        .orb-two {
          width: 380px;
          height: 380px;
          background: rgba(30, 201, 255, 0.2);
          bottom: -120px;
          right: -120px;
        }

        .orb-three {
          width: 240px;
          height: 240px;
          background: rgba(255, 128, 218, 0.17);
          top: 40%;
          right: 18%;
        }

        .wallet-shell {
          position: relative;
          z-index: 1;
          max-width: 1120px;
          margin: 0 auto;
          padding: 34px 18px 86px;
        }

        .wallet-header h1 {
          margin: 6px 0 8px;
          font-size: clamp(1.8rem, 4vw, 2.6rem);
          letter-spacing: -0.02em;
        }

        .kicker {
          margin: 0;
          font-size: 0.74rem;
          letter-spacing: 0.2em;
          color: #8e9bb8;
        }

        .subtle {
          margin: 0;
          color: #98a6c2;
          font-size: 0.92rem;
        }

        .mono {
          font-family: "DM Mono", monospace;
        }

        .balance-card {
          margin-top: 22px;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          background: rgba(16, 19, 31, 0.74);
          border: 1px solid rgba(122, 140, 184, 0.24);
          backdrop-filter: blur(8px);
          border-radius: 18px;
          padding: 16px;
          align-items: center;
        }

        .label {
          margin: 0;
          color: #8fa0bf;
          font-size: 0.8rem;
        }

        .balance-value {
          margin: 4px 0 0;
          font-size: clamp(1rem, 2.1vw, 1.4rem);
          font-weight: 700;
          color: #f0f5ff;
        }

        .metric-value {
          margin: 4px 0 0;
          color: #c8d4ec;
          font-size: 0.95rem;
        }

        .active-badge {
          justify-self: end;
          background: rgba(42, 213, 117, 0.16);
          border: 1px solid rgba(42, 213, 117, 0.5);
          color: #6df5ae;
          font-size: 0.73rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          border-radius: 999px;
          padding: 8px 12px;
        }

        .tabs-wrap {
          margin-top: 16px;
          background: rgba(12, 15, 25, 0.72);
          border: 1px solid rgba(121, 139, 180, 0.2);
          border-radius: 18px;
          padding: 14px;
        }

        .tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 14px;
        }

        .tab {
          border: 1px solid rgba(121, 139, 180, 0.25);
          background: rgba(19, 23, 36, 0.9);
          color: #b8c6e2;
          padding: 9px 14px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .tab.active {
          background: rgba(53, 114, 255, 0.2);
          border-color: rgba(94, 144, 255, 0.65);
          color: #e6f1ff;
        }

        .package-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .package-card {
          border: 1px solid rgba(113, 132, 175, 0.26);
          background: rgba(18, 22, 34, 0.85);
          border-radius: 14px;
          padding: 12px;
        }

        .title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .pkg-title {
          margin: 0;
          font-size: 0.98rem;
          font-weight: 700;
        }

        .prefix-chip {
          border: 1px solid rgba(121, 139, 180, 0.35);
          padding: 4px 8px;
          border-radius: 999px;
          font-size: 0.7rem;
          color: #abc0e8;
          letter-spacing: 0.09em;
        }

        .price-row {
          margin: 10px 0 8px;
          color: #d4e1fb;
          font-size: 0.89rem;
        }

        .bonus-badge {
          margin: 0 0 10px;
          display: inline-block;
          border-radius: 999px;
          padding: 4px 8px;
          border: 1px solid rgba(244, 190, 95, 0.58);
          color: #ffd98a;
          font-size: 0.7rem;
        }

        .buy-btn,
        .redeem-btn {
          width: 100%;
          border: none;
          border-radius: 10px;
          padding: 10px;
          cursor: pointer;
          font-weight: 700;
          color: #051022;
          background: linear-gradient(135deg, #77c2ff, #69f0cb);
        }

        .panel {
          margin-top: 12px;
          border: 1px solid rgba(121, 139, 180, 0.24);
          border-radius: 12px;
          background: rgba(14, 17, 28, 0.8);
          padding: 12px;
        }

        .panel-title {
          margin: 0 0 10px;
          font-size: 0.93rem;
          font-weight: 700;
        }

        .coupon-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          border: 1px solid rgba(121, 139, 180, 0.2);
          border-radius: 10px;
          padding: 10px;
          margin-top: 8px;
        }

        .code {
          margin: 0;
          font-size: 0.88rem;
          color: #d9e5ff;
        }

        .status {
          border-radius: 999px;
          padding: 5px 9px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .status.active {
          background: rgba(38, 198, 123, 0.16);
          border: 1px solid rgba(38, 198, 123, 0.5);
          color: #7dffbf;
        }

        .status.used {
          background: rgba(245, 188, 86, 0.14);
          border: 1px solid rgba(245, 188, 86, 0.42);
          color: #ffd88f;
        }

        .redeem-box {
          border: 1px solid rgba(121, 139, 180, 0.24);
          border-radius: 12px;
          background: rgba(14, 17, 28, 0.8);
          padding: 12px;
        }

        .redeem-row {
          display: grid;
          grid-template-columns: 1fr 180px;
          gap: 8px;
        }

        .redeem-input {
          width: 100%;
          border: 1px solid rgba(121, 139, 180, 0.32);
          background: rgba(10, 12, 20, 0.92);
          color: #eff6ff;
          border-radius: 10px;
          padding: 11px 12px;
          outline: none;
        }

        .active-coupon-btn {
          width: 100%;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          border: 1px solid rgba(121, 139, 180, 0.25);
          border-radius: 10px;
          background: rgba(20, 24, 39, 0.8);
          color: #c8d6f3;
          padding: 10px;
          margin-top: 8px;
          cursor: pointer;
          text-align: left;
        }

        .history-head,
        .history-row {
          display: grid;
          grid-template-columns: 2.2fr 1fr 1fr 0.8fr 1fr;
          gap: 10px;
          align-items: center;
        }

        .history-head {
          color: #8fa0bf;
          font-size: 0.76rem;
          margin-bottom: 6px;
        }

        .history-row {
          border: 1px solid rgba(121, 139, 180, 0.2);
          border-radius: 10px;
          padding: 10px;
          margin-top: 8px;
          color: #c8d6f3;
          font-size: 0.79rem;
        }

        .label-text {
          color: #e1ebff;
          font-family: "Sora", sans-serif;
          font-size: 0.84rem;
        }

        .toast {
          position: fixed;
          left: 50%;
          bottom: 20px;
          transform: translateX(-50%);
          z-index: 20;
          border-radius: 10px;
          padding: 11px 16px;
          font-size: 0.88rem;
          border: 1px solid;
          backdrop-filter: blur(8px);
        }

        .toast.success {
          color: #d9ffe9;
          background: rgba(20, 78, 53, 0.82);
          border-color: rgba(87, 236, 157, 0.48);
        }

        .toast.error {
          color: #ffe1e1;
          background: rgba(87, 23, 23, 0.82);
          border-color: rgba(255, 120, 120, 0.5);
        }

        @media (max-width: 1000px) {
          .package-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .balance-card {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .active-badge {
            justify-self: start;
          }
        }

        @media (max-width: 720px) {
          .tabs {
            flex-wrap: wrap;
          }
          .redeem-row {
            grid-template-columns: 1fr;
          }
          .history-head {
            display: none;
          }
          .history-row {
            grid-template-columns: 1fr;
            gap: 4px;
          }
          .package-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
