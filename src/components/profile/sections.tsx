"use client";

import useSWR from "swr";
import type { ReactNode } from "react";

export type Bid = {
  id: string;
  title: string;
  amount: string;
  status: "active" | "outbid" | "won";
};

export type WatchItem = {
  id: string;
  title: string;
  endsIn: string;
};

export type WalletEntry = {
  id: string;
  label: string;
  value: string;
};

export type Order = {
  id: string;
  title: string;
  status: string;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchBids = async (): Promise<Bid[]> => {
  await delay(150);
  return [
    { id: "1", title: "Rolex Submariner", amount: "LKR 1,850,000", status: "active" },
    { id: "2", title: "Omega Speedmaster", amount: "LKR 1,420,000", status: "outbid" },
    { id: "3", title: "Patek Philippe", amount: "LKR 2,930,000", status: "won" },
  ];
};

const fetchWatchlist = async (): Promise<WatchItem[]> => {
  await delay(150);
  return [
    { id: "1", title: "Vintage Cartier Santos", endsIn: "2h 10m" },
    { id: "2", title: "Audemars Piguet Royal Oak", endsIn: "5h 05m" },
  ];
};

const fetchWallet = async (): Promise<WalletEntry[]> => {
  await delay(150);
  return [
    { id: "1", label: "Available Balance", value: "LKR 250,000" },
    { id: "2", label: "Pending Deposits", value: "LKR 75,000" },
    { id: "3", label: "Linked Cards", value: "2 Cards" },
  ];
};

const fetchOrders = async (): Promise<Order[]> => {
  await delay(150);
  return [
    { id: "1", title: "Omega Speedmaster", status: "Processing" },
    { id: "2", title: "Rolex Explorer", status: "Shipped" },
  ];
};

function SectionShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="section-shell">
      <div className="section-heading">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <div className="section-body">{children}</div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="section-loading">
      <div className="loading-line" />
      <div className="loading-line" />
      <div className="loading-line" />
    </div>
  );
}

function ErrorState() {
  return (
    <div className="section-error">Unable to load data. Try again.</div>
  );
}

export function BidsContent() {
  const { data, error, isLoading } = useSWR("bids", fetchBids);

  return (
    <SectionShell title="My Bids" subtitle="Your latest bidding activity.">
      {isLoading && <LoadingState />}
      {error && <ErrorState />}
      {data && (
        <ul className="section-list">
          {data.map((bid) => (
            <li key={bid.id} className={`section-item status-${bid.status}`}>
              <div>
                <p className="item-title">{bid.title}</p>
                <p className="item-meta">{bid.amount}</p>
              </div>
              <span className="item-badge">{bid.status}</span>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}

export function WatchlistContent() {
  const { data, error, isLoading } = useSWR("watchlist", fetchWatchlist);

  return (
    <SectionShell
      title="Watchlist"
      subtitle="Lots you are keeping an eye on."
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState />}
      {data && (
        <ul className="section-list">
          {data.map((item) => (
            <li key={item.id} className="section-item">
              <div>
                <p className="item-title">{item.title}</p>
                <p className="item-meta">Ends in {item.endsIn}</p>
              </div>
              <span className="item-badge">Live</span>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}

export function WalletContent() {
  const { data, error, isLoading } = useSWR("wallet", fetchWallet);

  return (
    <SectionShell title="Wallet" subtitle="Manage your balances and cards.">
      {isLoading && <LoadingState />}
      {error && <ErrorState />}
      {data && (
        <div className="section-grid">
          {data.map((entry) => (
            <div key={entry.id} className="section-card">
              <p className="item-meta">{entry.label}</p>
              <p className="item-title">{entry.value}</p>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

export function OrdersContent() {
  const { data, error, isLoading } = useSWR("orders", fetchOrders);

  return (
    <SectionShell title="Orders" subtitle="Track your recent purchases.">
      {isLoading && <LoadingState />}
      {error && <ErrorState />}
      {data && (
        <ul className="section-list">
          {data.map((order) => (
            <li key={order.id} className="section-item">
              <div>
                <p className="item-title">{order.title}</p>
                <p className="item-meta">Status: {order.status}</p>
              </div>
              <span className="item-badge">{order.status}</span>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}

export function SectionStyles() {
  return (
    <style jsx global>{`
      .section-shell {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .section-heading h3 {
        font-size: 18px;
        font-weight: 700;
        color: inherit;
      }

      .section-heading p {
        font-size: 13px;
        color: rgba(148, 163, 184, 0.9);
      }

      .section-body {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid rgba(148, 163, 184, 0.2);
        background: rgba(15, 23, 42, 0.25);
      }

      .section-card {
        padding: 14px;
        border-radius: 14px;
        border: 1px solid rgba(148, 163, 184, 0.2);
        background: rgba(15, 23, 42, 0.25);
      }

      .section-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 12px;
      }

      .item-title {
        font-size: 14px;
        font-weight: 600;
      }

      .item-meta {
        font-size: 12px;
        color: rgba(148, 163, 184, 0.9);
      }

      .item-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        text-transform: capitalize;
        background: rgba(16, 185, 129, 0.15);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.3);
      }

      .section-item.status-outbid .item-badge {
        background: rgba(248, 113, 113, 0.15);
        color: #f87171;
        border-color: rgba(248, 113, 113, 0.3);
      }

      .section-item.status-won .item-badge {
        background: rgba(59, 130, 246, 0.15);
        color: #60a5fa;
        border-color: rgba(59, 130, 246, 0.3);
      }

      .section-loading {
        display: grid;
        gap: 10px;
      }

      .loading-line {
        height: 14px;
        border-radius: 999px;
        background: linear-gradient(90deg, #1f2937 0%, #334155 50%, #1f2937 100%);
        background-size: 200% 100%;
        animation: shimmer 1.6s infinite;
      }

      .section-error {
        padding: 12px;
        border-radius: 12px;
        background: rgba(248, 113, 113, 0.12);
        color: #f87171;
        font-size: 13px;
      }

      @keyframes shimmer {
        0% {
          background-position: 0% 50%;
        }
        100% {
          background-position: 100% 50%;
        }
      }
    `}</style>
  );
}
