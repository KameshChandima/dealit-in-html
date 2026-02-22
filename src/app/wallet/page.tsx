"use client";

import { useState } from "react";

type PackageTier = "starter" | "basic" | "pro" | "elite";

type TokenPackage = {
  id: PackageTier;
  emoji: string;
  name: string;
  lkr: number;
  tokens: number;
  badge?: string;
  buttonColor: string;
  gradient: string;
};

type TransactionEntry = {
  id: string;
  label: string;
  date: string;
  time: string;
  kind: "credit" | "debit";
  tokens: number;
  lkrAmount?: number;
};

const TOKEN_RATE_LKR = 1000;
const TOKEN_RATE_AMOUNT = 300;

const PACKAGES: TokenPackage[] = [
  {
    id: "starter",
    emoji: "🥉",
    name: "Starter",
    lkr: 1000,
    tokens: 300,
    buttonColor: "#dca45d",
    gradient: "linear-gradient(145deg, rgba(220,164,93,0.18), rgba(16,22,34,0.98) 55%)",
  },
  {
    id: "basic",
    emoji: "🥈",
    name: "Basic",
    lkr: 2500,
    tokens: 800,
    badge: "Small Bonus",
    buttonColor: "#9bb8d8",
    gradient: "linear-gradient(145deg, rgba(160,188,220,0.2), rgba(16,22,34,0.98) 55%)",
  },
  {
    id: "pro",
    emoji: "🥇",
    name: "Pro",
    lkr: 5000,
    tokens: 1800,
    badge: "Popular",
    buttonColor: "#57d39a",
    gradient: "linear-gradient(145deg, rgba(86,211,154,0.24), rgba(16,22,34,0.98) 55%)",
  },
  {
    id: "elite",
    emoji: "💎",
    name: "Elite",
    lkr: 10000,
    tokens: 4000,
    badge: "Best Value",
    buttonColor: "#5ec0ff",
    gradient: "linear-gradient(145deg, rgba(94,192,255,0.22), rgba(16,22,34,0.98) 55%)",
  },
];

const INITIAL_TRANSACTIONS: TransactionEntry[] = [
  {
    id: "txn-1",
    label: "Purchased Pro",
    date: "2026-02-19",
    time: "09:14 AM",
    kind: "credit",
    tokens: 1800,
    lkrAmount: 5000,
  },
  {
    id: "txn-2",
    label: "Bid Used on Rolex Submariner",
    date: "2026-02-19",
    time: "11:42 AM",
    kind: "debit",
    tokens: 120,
  },
  {
    id: "txn-3",
    label: "Purchased Basic",
    date: "2026-02-20",
    time: "04:08 PM",
    kind: "credit",
    tokens: 800,
    lkrAmount: 2500,
  },
  {
    id: "txn-4",
    label: "Bid Used on TAG Heuer Carrera",
    date: "2026-02-21",
    time: "08:31 PM",
    kind: "debit",
    tokens: 75,
  },
];

function formatLkr(value: number) {
  return `LKR ${value.toLocaleString("en-US")}`;
}

function formatPerToken(lkr: number, tokens: number) {
  const rate = lkr / tokens;
  return `${rate.toFixed(2)} LKR / token`;
}

export default function WalletPage() {
  const [isRegisteredUser] = useState(true);
  const [activeTab, setActiveTab] = useState<"buy" | "history">("buy");
  const [balance, setBalance] = useState(2450);
  const [buyingId, setBuyingId] = useState<PackageTier | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<TransactionEntry[]>(INITIAL_TRANSACTIONS);

  const lkrEquivalent = Math.floor((balance / TOKEN_RATE_AMOUNT) * TOKEN_RATE_LKR);

  const rootStyle: React.CSSProperties = {
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    background: "#080c14",
    color: "#e9edf8",
    fontFamily: "'Sora', sans-serif",
    padding: "32px 18px 80px",
  };

  const sectionStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: 1120,
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  };

  function triggerToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }

  function handleBuy(pkg: TokenPackage) {
    if (!isRegisteredUser) {
      triggerToast("Please log in to purchase tokens.");
      return;
    }
    if (buyingId) return;
    setBuyingId(pkg.id);
    window.setTimeout(() => {
      setBalance((prev) => prev + pkg.tokens);
      setTransactions((prev) => [
        {
          id: `txn-${Date.now()}`,
          label: `Purchased ${pkg.name}`,
          date: new Date().toISOString().slice(0, 10),
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          kind: "credit",
          tokens: pkg.tokens,
          lkrAmount: pkg.lkr,
        },
        ...prev,
      ]);
      setBuyingId(null);
      triggerToast(`${pkg.name} purchase successful. +${pkg.tokens.toLocaleString()} tokens`);
    }, 1200);
  }

  return (
    <div style={rootStyle}>
      <div className="grain" />
      <div className="orb orbA" />
      <div className="orb orbB" />
      <div className="orb orbC" />

      <div style={sectionStyle}>
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(28px, 5vw, 44px)",
            letterSpacing: "-0.04em",
            fontWeight: 700,
          }}
        >
          Wallet Service
        </h1>
        <p style={{ marginTop: 10, marginBottom: 0, color: "#93a0bb", maxWidth: 700, lineHeight: 1.6 }}>
          Token rate: {TOKEN_RATE_LKR.toLocaleString()} LKR = {TOKEN_RATE_AMOUNT} tokens. Buy token packages and track all credits/debits in one place.
        </p>

        <section
          style={{
            marginTop: 24,
            borderRadius: 20,
            border: "1px solid rgba(255,255,255,0.14)",
            background: "linear-gradient(150deg, rgba(22,29,46,0.96), rgba(11,15,24,0.94))",
            boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
            padding: 20,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div className="shimmerLine" />
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  borderRadius: 999,
                  padding: "4px 10px",
                  background: "rgba(87, 211, 154, 0.16)",
                  border: "1px solid rgba(87, 211, 154, 0.4)",
                  color: "#7df0be",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.09em",
                }}
              >
                ACTIVE
              </div>
              <p style={{ margin: "16px 0 6px", color: "#91a0be", fontSize: 13 }}>Current Token Balance</p>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "clamp(30px, 4vw, 46px)", fontWeight: 700, color: "#f4f7ff" }}>
                {balance.toLocaleString()}
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "0 0 6px", color: "#91a0be", fontSize: 13 }}>Equivalent Value</p>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "clamp(20px, 3vw, 32px)", fontWeight: 700, color: "#cfe1ff" }}>
                {formatLkr(lkrEquivalent)}
              </div>
            </div>
          </div>
        </section>

        <section style={{ marginTop: 18 }}>
          <div
            style={{
              display: "inline-flex",
              gap: 8,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.03)",
              borderRadius: 12,
              padding: 6,
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab("buy")}
              style={{
                border: "none",
                borderRadius: 8,
                padding: "10px 14px",
                cursor: "pointer",
                fontFamily: "'Sora', sans-serif",
                fontWeight: 600,
                fontSize: 13,
                color: activeTab === "buy" ? "#08101d" : "#b9c5dd",
                background: activeTab === "buy" ? "#82d7ff" : "transparent",
              }}
            >
              Buy Tokens
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              style={{
                border: "none",
                borderRadius: 8,
                padding: "10px 14px",
                cursor: "pointer",
                fontFamily: "'Sora', sans-serif",
                fontWeight: 600,
                fontSize: 13,
                color: activeTab === "history" ? "#08101d" : "#b9c5dd",
                background: activeTab === "history" ? "#82d7ff" : "transparent",
              }}
            >
              Transaction History
            </button>
          </div>
        </section>

        {activeTab === "buy" ? (
          <section
            style={{
              marginTop: 20,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                style={{
                  border: "1px solid rgba(255,255,255,0.14)",
                  borderRadius: 18,
                  padding: 16,
                  background: pkg.gradient,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {pkg.badge ? (
                  <span
                    style={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.14)",
                      border: "1px solid rgba(255,255,255,0.22)",
                      padding: "5px 8px",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      color: "#dbe8ff",
                    }}
                  >
                    {pkg.badge}
                  </span>
                ) : null}

                <div style={{ fontSize: 26, marginBottom: 8 }}>{pkg.emoji}</div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{pkg.name}</h3>

                <div style={{ marginTop: 10, fontFamily: "'DM Mono', monospace", fontSize: 27, fontWeight: 700 }}>
                  {pkg.tokens.toLocaleString()}
                  <span style={{ marginLeft: 6, fontSize: 13, color: "#9db0cf", fontWeight: 500 }}>tokens</span>
                </div>

                <div style={{ marginTop: 12, color: "#d7e2f8", fontSize: 15, fontWeight: 600 }}>{formatLkr(pkg.lkr)}</div>
                <div style={{ marginTop: 4, color: "#9db0cf", fontSize: 12, fontFamily: "'DM Mono', monospace" }}>
                  {formatPerToken(pkg.lkr, pkg.tokens)}
                </div>

                <button
                  type="button"
                  onClick={() => handleBuy(pkg)}
                  disabled={buyingId !== null}
                  style={{
                    marginTop: 16,
                    width: "100%",
                    border: "none",
                    borderRadius: 10,
                    padding: "12px 10px",
                    cursor: buyingId === null ? "pointer" : "not-allowed",
                    color: "#060d18",
                    background: pkg.buttonColor,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    opacity: buyingId !== null && buyingId !== pkg.id ? 0.65 : 1,
                  }}
                >
                  {buyingId === pkg.id ? (
                    <>
                      <span className="spinner" />
                      Processing...
                    </>
                  ) : (
                    "Buy Now"
                  )}
                </button>
              </article>
            ))}
          </section>
        ) : (
          <section
            style={{
              marginTop: 20,
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.03)",
              overflow: "hidden",
            }}
          >
            {transactions.map((txn) => (
              <div
                key={txn.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.4fr 0.9fr 0.9fr 0.8fr",
                  gap: 10,
                  alignItems: "center",
                  padding: "14px 14px",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{txn.label}</div>
                  <div style={{ marginTop: 4, color: "#97a6c1", fontSize: 12, fontFamily: "'DM Mono', monospace" }}>
                    {txn.date} • {txn.time}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontWeight: 700,
                    color: txn.kind === "credit" ? "#73e4a9" : "#ff8b9d",
                    fontSize: 14,
                  }}
                >
                  {txn.kind === "credit" ? "+" : "-"}
                  {txn.tokens.toLocaleString()} tokens
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", color: "#c9d6ef", fontSize: 13 }}>
                  {txn.lkrAmount ? formatLkr(txn.lkrAmount) : "—"}
                </div>
                <div
                  style={{
                    justifySelf: "start",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    padding: "5px 8px",
                    borderRadius: 999,
                    border: "1px solid",
                    color: txn.kind === "credit" ? "#73e4a9" : "#ff8b9d",
                    borderColor: txn.kind === "credit" ? "rgba(115,228,169,0.35)" : "rgba(255,139,157,0.35)",
                    background: txn.kind === "credit" ? "rgba(115,228,169,0.1)" : "rgba(255,139,157,0.1)",
                  }}
                >
                  {txn.kind.toUpperCase()}
                </div>
              </div>
            ))}
          </section>
        )}
      </div>

      {toast ? (
        <div
          style={{
            position: "fixed",
            left: "50%",
            bottom: 24,
            transform: "translateX(-50%)",
            zIndex: 20,
            borderRadius: 12,
            border: "1px solid rgba(130,215,255,0.35)",
            background: "rgba(14,28,46,0.96)",
            boxShadow: "0 12px 35px rgba(0,0,0,0.4)",
            color: "#e6f5ff",
            padding: "12px 16px",
            fontSize: 13,
            fontWeight: 600,
            backdropFilter: "blur(6px)",
          }}
        >
          {toast}
        </div>
      ) : null}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700&display=swap');

        .grain {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          opacity: 0.13;
          background-image:
            radial-gradient(circle at 20% 30%, rgba(255,255,255,0.3) 0.6px, transparent 0.7px),
            radial-gradient(circle at 80% 70%, rgba(255,255,255,0.25) 0.6px, transparent 0.7px);
          background-size: 4px 4px, 3px 3px;
          mix-blend-mode: soft-light;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(85px);
          z-index: 0;
        }
        .orbA {
          width: 320px;
          height: 320px;
          top: -80px;
          left: -70px;
          background: rgba(80, 190, 255, 0.2);
        }
        .orbB {
          width: 280px;
          height: 280px;
          top: 24%;
          right: -80px;
          background: rgba(88, 211, 154, 0.16);
        }
        .orbC {
          width: 260px;
          height: 260px;
          bottom: -80px;
          left: 35%;
          background: rgba(145, 129, 255, 0.12);
        }

        .shimmerLine {
          position: absolute;
          top: 0;
          left: -30%;
          width: 140%;
          height: 2px;
          background: linear-gradient(90deg, transparent, #8ce6ff, transparent);
          animation: shimmer 3.6s linear infinite;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 2px solid rgba(8, 12, 20, 0.35);
          border-top-color: #08101d;
          animation: spin 0.9s linear infinite;
        }

        @media (max-width: 720px) {
          div[style*="grid-template-columns: 1.4fr 0.9fr 0.9fr 0.8fr"] {
            grid-template-columns: 1fr;
          }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-20%); }
          100% { transform: translateX(20%); }
        }
      `}</style>
    </div>
  );
}
