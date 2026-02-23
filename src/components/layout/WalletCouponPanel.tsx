"use client";

import { useState } from "react";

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
  { id: "t-1", label: "Coupon Purchase • Silver", kind: "purchase", at: "2026-02-20T09:10:00.000Z", tokenChange: 0, lkrAmount: 2500 },
  { id: "t-2", label: "Coupon Redeemed • Bronze", kind: "redeem", at: "2026-02-17T08:45:00.000Z", tokenChange: 300, lkrAmount: 1000 },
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

function tokenToLkr(tokens: number) {
  return Math.round((tokens / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}

function randomBlock(length: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function createCouponCode(prefix: CouponPackage["prefix"]) {
  return `${prefix}-${randomBlock(4)}-${randomBlock(4)}`;
}

function makeId(prefix: string) {
  return `${prefix}-${new Date().getTime()}-${Math.floor(Math.random() * 1000)}`;
}

export default function WalletCouponPanel() {
  const [activeTab, setActiveTab] = useState<WalletTab>("buy");
  const [balance, setBalance] = useState(1915);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);
  const [redeemInput, setRedeemInput] = useState("");
  const [toast, setToast] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [toastTimer, setToastTimer] = useState<number | null>(null);

  const unusedCoupons = coupons.filter((c) => c.status === "Active");

  function showToast(kind: "success" | "error", message: string) {
    if (toastTimer) window.clearTimeout(toastTimer);
    setToast({ kind, message });
    const id = window.setTimeout(() => setToast(null), 2400);
    setToastTimer(id);
  }

  function addTx(tx: Tx) {
    setHistory((prev) => [tx, ...prev]);
  }

  function buyCoupon(pkg: CouponPackage) {
    let code = createCouponCode(pkg.prefix);
    const existing = new Set(coupons.map((c) => c.code));
    while (existing.has(code)) code = createCouponCode(pkg.prefix);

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
    addTx({ id: makeId("t"), label: `Coupon Purchase • ${pkg.name}`, kind: "purchase", at: nowIso, tokenChange: 0, lkrAmount: pkg.lkr });
    showToast("success", `Coupon purchased: ${code}`);
  }

  function redeemCoupon() {
    const code = redeemInput.trim().toUpperCase();
    if (!code) return showToast("error", "Enter a coupon code to redeem.");

    const target = coupons.find((c) => c.code === code);
    if (!target) return showToast("error", "Invalid coupon code.");
    if (target.status === "Used") return showToast("error", "This coupon code has already been used.");

    const nowIso = new Date().toISOString();
    setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, status: "Used", redeemedAt: nowIso } : c)));
    setBalance((prev) => prev + target.tokens);
    addTx({ id: makeId("t"), label: `Coupon Redeemed • ${target.packageName}`, kind: "redeem", at: nowIso, tokenChange: target.tokens, lkrAmount: target.lkr });
    setRedeemInput("");
    showToast("success", `Redeemed successfully. +${target.tokens} tokens added.`);
  }

  return (
    <div className="wallet-panel-root">
      <div className="wallet-panel-header">
        <p className="wallet-kicker">COUPON FLOW</p>
        <p className="wallet-sub">Buy Coupon → Redeem Code → Get Tokens</p>
      </div>

      <section className="wallet-balance-card">
        <div>
          <p className="wallet-label">Token Balance</p>
          <p className="wallet-mono wallet-balance-value">{balance.toLocaleString("en-US")} TOKENS</p>
        </div>
        <div>
          <p className="wallet-label">LKR Equivalent</p>
          <p className="wallet-mono wallet-metric-value">{formatLkr(tokenToLkr(balance))}</p>
        </div>
        <div>
          <p className="wallet-label">Unused Coupons</p>
          <p className="wallet-mono wallet-metric-value">{unusedCoupons.length}</p>
        </div>
        <div className="wallet-active-badge">ACTIVE</div>
      </section>

      <section className="wallet-tabs-wrap">
        <div className="wallet-tabs">
          <button className={activeTab === "buy" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("buy")} type="button">Buy Coupons</button>
          <button className={activeTab === "redeem" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("redeem")} type="button">Redeem</button>
          <button className={activeTab === "history" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("history")} type="button">History</button>
        </div>

        {activeTab === "buy" && (
          <div>
            <div className="wallet-package-grid">
              {COUPON_PACKAGES.map((pkg) => (
                <article key={pkg.id} className="wallet-package-card">
                  <div className="wallet-title-row">
                    <p className="wallet-pkg-title">{pkg.icon} {pkg.name}</p>
                    <span className="wallet-prefix-chip">{pkg.prefix}</span>
                  </div>
                  <p className="wallet-mono wallet-price-row">{formatLkr(pkg.lkr)} → {pkg.tokens.toLocaleString("en-US")} tokens</p>
                  {pkg.badge && <p className="wallet-bonus-badge">{pkg.badge}</p>}
                  <button className="wallet-buy-btn" onClick={() => buyCoupon(pkg)} type="button">Buy Coupon</button>
                </article>
              ))}
            </div>

            <div className="wallet-panel">
              <p className="wallet-panel-title">My Coupons</p>
              {coupons.length === 0 && <p className="wallet-subtle">No coupons yet.</p>}
              {coupons.map((coupon) => (
                <div key={coupon.id} className="wallet-coupon-row">
                  <div>
                    <p className="wallet-mono wallet-code">{coupon.code}</p>
                    <p className="wallet-subtle">{coupon.packageName} • {formatLkr(coupon.lkr)} • {coupon.tokens} tokens</p>
                  </div>
                  <span className={coupon.status === "Active" ? "wallet-status active" : "wallet-status used"}>{coupon.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "redeem" && (
          <div>
            <div className="wallet-redeem-box">
              <p className="wallet-panel-title">Redeem Coupon Code</p>
              <div className="wallet-redeem-row">
                <input value={redeemInput} onChange={(e) => setRedeemInput(e.target.value.toUpperCase())} placeholder="Enter code (e.g. GLD-XKQP-7R2M)" className="wallet-redeem-input wallet-mono" />
                <button onClick={redeemCoupon} className="wallet-redeem-btn" type="button">Redeem</button>
              </div>
            </div>

            <div className="wallet-panel">
              <p className="wallet-panel-title">Active Coupons (click to auto-fill)</p>
              {unusedCoupons.length === 0 && <p className="wallet-subtle">No active coupons available.</p>}
              {unusedCoupons.map((coupon) => (
                <button key={coupon.id} className="wallet-active-coupon-btn" onClick={() => setRedeemInput(coupon.code)} type="button">
                  <span className="wallet-mono">{coupon.code}</span>
                  <span>{coupon.tokens} tokens</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="wallet-panel">
            <p className="wallet-panel-title">Transactions</p>
            <div className="wallet-history-head wallet-mono"><span>Label</span><span>Date</span><span>Time</span><span>Tokens</span><span>LKR</span></div>
            {history.map((tx) => {
              const dt = formatDateTime(tx.at);
              const tokenColor = tx.tokenChange > 0 ? "#21d07a" : tx.tokenChange < 0 ? "#ff6b6b" : "#f3c969";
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
          --bg: #f6f8ff;
          --text: #1a2440;
          --muted: #5e6f93;
          --line: rgba(68, 89, 136, 0.2);
          --surface: rgba(255, 255, 255, 0.78);
          --surface-2: rgba(255, 255, 255, 0.88);
          --chip: rgba(84, 111, 173, 0.14);
          --chip-text: #385185;
          position: relative;
          border: 1px solid var(--line);
          border-radius: 18px;
          padding: 20px;
          background: var(--bg);
          color: var(--text);
          font-family: "Sora", sans-serif;
          overflow: hidden;
        }

        :global(.dark) .wallet-panel-root {
          --bg: #07090f;
          --text: #e8ecf5;
          --muted: #9fb0d1;
          --line: rgba(121, 139, 180, 0.26);
          --surface: rgba(14, 17, 28, 0.84);
          --surface-2: rgba(12, 15, 25, 0.78);
          --chip: rgba(84, 111, 173, 0.2);
          --chip-text: #b8c6e2;
        }

        .wallet-panel-root::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.12;
          background-image: radial-gradient(rgba(255, 255, 255, 0.18) 0.5px, transparent 0.5px);
          background-size: 3px 3px;
        }

        .wallet-panel-root::after {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          background: rgba(95, 122, 255, 0.22);
          filter: blur(60px);
          border-radius: 999px;
          right: -80px;
          top: -90px;
          pointer-events: none;
        }

        .wallet-panel-header,
        .wallet-balance-card,
        .wallet-tabs-wrap {
          position: relative;
          z-index: 1;
        }

        .wallet-kicker {
          margin: 0;
          color: var(--muted);
          font-size: 0.78rem;
          letter-spacing: 0.18em;
        }

        .wallet-sub {
          margin: 4px 0 0;
          color: var(--muted);
          font-size: 0.95rem;
        }

        .wallet-mono {
          font-family: "DM Mono", monospace;
        }

        .wallet-balance-card {
          margin-top: 14px;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          padding: 16px;
          border: 1px solid var(--line);
          border-radius: 14px;
          background: var(--surface);
          align-items: center;
        }

        .wallet-label { margin: 0; color: var(--muted); font-size: 0.8rem; }
        .wallet-balance-value { margin: 4px 0 0; color: var(--text); font-size: 1.05rem; font-weight: 700; }
        .wallet-metric-value { margin: 4px 0 0; color: var(--text); font-size: 0.9rem; }

        .wallet-active-badge {
          justify-self: end;
          background: rgba(42, 213, 117, 0.16);
          border: 1px solid rgba(42, 213, 117, 0.5);
          color: #6df5ae;
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          border-radius: 999px;
          padding: 6px 10px;
        }

        .wallet-tabs-wrap {
          margin-top: 14px;
          border: 1px solid var(--line);
          border-radius: 14px;
          background: var(--surface-2);
          padding: 14px;
        }

        .wallet-tabs { display: flex; gap: 10px; margin-bottom: 12px; }
        .wallet-tab {
          border: 1px solid var(--line);
          background: var(--chip);
          color: var(--chip-text);
          padding: 10px 14px;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
        }
        .wallet-tab.active {
          background: rgba(53, 114, 255, 0.2);
          border-color: rgba(94, 144, 255, 0.65);
          color: #e6f1ff;
        }

        .wallet-package-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
        .wallet-package-card {
          border: 1px solid var(--line);
          background: var(--surface);
          border-radius: 12px;
          padding: 12px;
        }
        .wallet-title-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .wallet-pkg-title { margin: 0; font-size: 0.95rem; font-weight: 700; }
        .wallet-prefix-chip {
          border: 1px solid var(--line);
          padding: 3px 7px;
          border-radius: 999px;
          font-size: 0.7rem;
          color: var(--chip-text);
          letter-spacing: 0.08em;
        }
        .wallet-price-row { margin: 9px 0 8px; color: var(--text); font-size: 0.82rem; }
        .wallet-bonus-badge {
          margin: 0 0 8px;
          display: inline-block;
          border-radius: 999px;
          padding: 3px 7px;
          border: 1px solid rgba(244, 190, 95, 0.58);
          color: #ffd98a;
          font-size: 0.64rem;
        }
        .wallet-buy-btn,
        .wallet-redeem-btn {
          width: 100%;
          border: none;
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          font-size: 0.82rem;
          font-weight: 700;
          color: #051022;
          background: linear-gradient(135deg, #77c2ff, #69f0cb);
        }

        .wallet-panel {
          margin-top: 12px;
          border: 1px solid var(--line);
          border-radius: 12px;
          background: var(--surface);
          padding: 12px;
        }
        .wallet-panel-title { margin: 0 0 8px; font-size: 0.9rem; font-weight: 700; }
        .wallet-subtle { margin: 0; color: var(--muted); font-size: 0.8rem; }

        .wallet-coupon-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          border: 1px solid var(--line);
          border-radius: 10px;
          padding: 8px;
          margin-top: 7px;
        }
        .wallet-code { margin: 0; font-size: 0.8rem; color: var(--text); }

        .wallet-status {
          border-radius: 999px;
          padding: 4px 8px;
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.07em;
          text-transform: uppercase;
        }
        .wallet-status.active { background: rgba(38, 198, 123, 0.16); border: 1px solid rgba(38, 198, 123, 0.5); color: #7dffbf; }
        .wallet-status.used { background: rgba(245, 188, 86, 0.14); border: 1px solid rgba(245, 188, 86, 0.42); color: #ffd88f; }

        .wallet-redeem-box {
          border: 1px solid var(--line);
          border-radius: 12px;
          background: var(--surface);
          padding: 10px;
        }
        .wallet-redeem-row { display: grid; grid-template-columns: 1fr 120px; gap: 7px; }
        .wallet-redeem-input {
          width: 100%;
          border: 1px solid var(--line);
          background: rgba(236, 242, 255, 0.7);
          color: var(--text);
          border-radius: 8px;
          padding: 9px 10px;
          outline: none;
          font-size: 0.76rem;
        }
        :global(.dark) .wallet-redeem-input {
          background: rgba(10, 12, 20, 0.92);
        }

        .wallet-active-coupon-btn {
          width: 100%;
          display: flex;
          justify-content: space-between;
          gap: 10px;
          border: 1px solid var(--line);
          border-radius: 10px;
          background: var(--surface-2);
          color: var(--text);
          padding: 8px;
          margin-top: 7px;
          cursor: pointer;
          text-align: left;
          font-size: 0.74rem;
        }

        .wallet-history-head,
        .wallet-history-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 0.7fr 0.9fr;
          gap: 8px;
          align-items: center;
        }
        .wallet-history-head { color: var(--muted); font-size: 0.68rem; margin-bottom: 5px; }
        .wallet-history-row {
          border: 1px solid var(--line);
          border-radius: 10px;
          padding: 8px;
          margin-top: 7px;
          color: var(--text);
          font-size: 0.72rem;
        }
        .wallet-label-text { color: var(--text); font-family: "Sora", sans-serif; font-size: 0.78rem; }

        .wallet-toast {
          position: fixed;
          left: 50%;
          bottom: 16px;
          transform: translateX(-50%);
          z-index: 10001;
          border-radius: 9px;
          padding: 9px 12px;
          font-size: 0.78rem;
          border: 1px solid;
          backdrop-filter: blur(8px);
        }
        .wallet-toast.success { color: #d9ffe9; background: rgba(20, 78, 53, 0.86); border-color: rgba(87, 236, 157, 0.48); }
        .wallet-toast.error { color: #ffe1e1; background: rgba(87, 23, 23, 0.86); border-color: rgba(255, 120, 120, 0.5); }

        @media (min-width: 1100px) {
          .wallet-panel-root {
            padding: 28px;
            border-radius: 22px;
          }
          .wallet-kicker {
            font-size: 0.9rem;
          }
          .wallet-sub {
            font-size: 1.08rem;
          }
          .wallet-balance-card {
            gap: 18px;
            padding: 22px;
          }
          .wallet-label {
            font-size: 0.95rem;
          }
          .wallet-balance-value {
            font-size: 1.5rem;
          }
          .wallet-metric-value {
            font-size: 1.15rem;
          }
          .wallet-tabs-wrap {
            padding: 18px;
          }
          .wallet-tab {
            padding: 12px 18px;
            font-size: 1.05rem;
          }
          .wallet-package-card {
            padding: 16px;
            border-radius: 14px;
          }
          .wallet-pkg-title {
            font-size: 1.1rem;
          }
          .wallet-price-row {
            font-size: 1rem;
          }
          .wallet-buy-btn,
          .wallet-redeem-btn {
            padding: 12px;
            font-size: 0.95rem;
          }
          .wallet-panel-title {
            font-size: 1.05rem;
          }
          .wallet-code {
            font-size: 0.95rem;
          }
          .wallet-history-row {
            font-size: 0.85rem;
          }
          .wallet-label-text {
            font-size: 0.94rem;
          }
        }

        @media (max-width: 1024px) {
          .wallet-package-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        @media (max-width: 900px) {
          .wallet-balance-card { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .wallet-active-badge { justify-self: start; }
        }

        @media (max-width: 700px) {
          .wallet-package-grid { grid-template-columns: 1fr; }
          .wallet-redeem-row { grid-template-columns: 1fr; }
          .wallet-history-head { display: none; }
          .wallet-history-row { grid-template-columns: 1fr; gap: 3px; }
        }
      `}</style>
    </div>
  );
}
