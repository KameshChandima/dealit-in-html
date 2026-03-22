"use client";

import { COUPON_PACKAGES, type CouponTone } from "@/data/couponPackages";
import {
  ArrowRight,
  CheckCircle2,
  Hand,
  Send,
  History,
  Tag,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type WalletTab = "send" | "request" | "redeem" | "history";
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
  kind: "purchase" | "redeem" | "debit" | "credit" | "transfer";
  at: string;
  tokenChange: number;
  lkrAmount?: number;
};
type NotificationType =
  | "INCOMING_TRANSFER"
  | "TOKEN_REQUEST"
  | "REQUEST_ACCEPTED"
  | "REQUEST_DECLINED";
type NotificationStatus = "PENDING" | "ACCEPTED" | "DECLINED";
type Notification = {
  id: string;
  type: NotificationType;
  fromPhone: string;
  toPhone: string;
  amount: number;
  message?: string;
  status: NotificationStatus;
  createdAt: string;
  read: boolean;
};
type User = {
  phoneNumber: string;
  name: string;
  tokenBalance: number;
  notifications: Notification[];
};
type UserAction =
  | {
      type: "SEND_TOKENS";
      fromPhone: string;
      toPhone: string;
      amount: number;
      createdAt: string;
    }
  | {
      type: "REQUEST_TOKENS";
      fromPhone: string;
      toPhone: string;
      amount: number;
      message?: string;
      createdAt: string;
    }
  | {
      type: "ACCEPT_INCOMING_TRANSFER";
      userPhone: string;
      notificationId: string;
      createdAt: string;
    }
  | {
      type: "DECLINE_INCOMING_TRANSFER";
      userPhone: string;
      notificationId: string;
      createdAt: string;
    }
  | {
      type: "ACCEPT_TOKEN_REQUEST";
      userPhone: string;
      notificationId: string;
      createdAt: string;
    }
  | {
      type: "DECLINE_TOKEN_REQUEST";
      userPhone: string;
      notificationId: string;
      createdAt: string;
    }
  | { type: "CREDIT_TOKENS"; userPhone: string; amount: number };

const CURRENT_USER_PHONE = "+94771234567";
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
  {
    id: "t-1",
    label: "Coupon Purchase · Silver Plus",
    kind: "purchase",
    at: "2026-02-20T09:10:00.000Z",
    tokenChange: 0,
    lkrAmount: 2500,
  },
  {
    id: "t-2",
    label: "Coupon Redeemed · Gold Pro",
    kind: "redeem",
    at: "2026-02-17T08:45:00.000Z",
    tokenChange: 1800,
    lkrAmount: 5000,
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
const INITIAL_USERS: User[] = [
  {
    phoneNumber: "+94771234567",
    name: "Asel Perera",
    tokenBalance: 1915,
    notifications: [],
  },
  {
    phoneNumber: "+94779876543",
    name: "Kasun P.",
    tokenBalance: 3200,
    notifications: [],
  },
  {
    phoneNumber: "+94712345678",
    name: "Nimal S.",
    tokenBalance: 800,
    notifications: [],
  },
  {
    phoneNumber: "+94756789012",
    name: "Dilani R.",
    tokenBalance: 5000,
    notifications: [],
  },
];

function formatLkr(v: number) {
  return `LKR ${v.toLocaleString("en-US")}`;
}
function formatDateTime(v: string) {
  const d = new Date(v);
  return {
    date: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(d),
    time: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d),
  };
}
function tokenToLkr(t: number) {
  return Math.round((t / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}
function makeId(p: string) {
  return `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
function normalizePhone(value: string) {
  let v = value.trim().replace(/\s+/g, "");
  if (!v) return "";
  if (!v.startsWith("+")) {
    if (v.startsWith("94")) v = `+${v}`;
    else if (v.startsWith("0")) v = `+94${v.slice(1)}`;
    else v = `+94${v}`;
  }
  return v;
}

function usersReducer(state: User[], action: UserAction): User[] {
  const upd = (phone: string, fn: (u: User) => User) =>
    state.map((u) => (u.phoneNumber === phone ? fn(u) : u));
  switch (action.type) {
    case "SEND_TOKENS": {
      const note: Notification = {
        id: makeId("n"),
        type: "INCOMING_TRANSFER",
        fromPhone: action.fromPhone,
        toPhone: action.toPhone,
        amount: action.amount,
        status: "PENDING",
        createdAt: action.createdAt,
        read: false,
      };
      return upd(action.fromPhone, (u) => ({
        ...u,
        tokenBalance: u.tokenBalance - action.amount,
      })).map((u) =>
        u.phoneNumber === action.toPhone
          ? { ...u, notifications: [note, ...u.notifications] }
          : u,
      );
    }
    case "REQUEST_TOKENS": {
      const note: Notification = {
        id: makeId("n"),
        type: "TOKEN_REQUEST",
        fromPhone: action.fromPhone,
        toPhone: action.toPhone,
        amount: action.amount,
        message: action.message,
        status: "PENDING",
        createdAt: action.createdAt,
        read: false,
      };
      return upd(action.toPhone, (u) => ({
        ...u,
        notifications: [note, ...u.notifications],
      }));
    }
    case "ACCEPT_INCOMING_TRANSFER": {
      const note = state
        .find((u) => u.phoneNumber === action.userPhone)
        ?.notifications.find((n) => n.id === action.notificationId);
      if (!note) return state;
      return upd(action.userPhone, (u) => ({
        ...u,
        tokenBalance: u.tokenBalance + note.amount,
        notifications: u.notifications.map((n) =>
          n.id === action.notificationId
            ? { ...n, status: "ACCEPTED", read: true }
            : n,
        ),
      }));
    }
    case "DECLINE_INCOMING_TRANSFER": {
      const note = state
        .find((u) => u.phoneNumber === action.userPhone)
        ?.notifications.find((n) => n.id === action.notificationId);
      if (!note) return state;
      return upd(action.userPhone, (u) => ({
        ...u,
        notifications: u.notifications.map((n) =>
          n.id === action.notificationId
            ? { ...n, status: "DECLINED", read: true }
            : n,
        ),
      })).map((u) =>
        u.phoneNumber === note.fromPhone
          ? { ...u, tokenBalance: u.tokenBalance + note.amount }
          : u,
      );
    }
    case "ACCEPT_TOKEN_REQUEST": {
      const note = state
        .find((u) => u.phoneNumber === action.userPhone)
        ?.notifications.find((n) => n.id === action.notificationId);
      if (!note) return state;
      return upd(action.userPhone, (u) => ({
        ...u,
        tokenBalance: u.tokenBalance - note.amount,
        notifications: u.notifications.map((n) =>
          n.id === action.notificationId
            ? { ...n, status: "ACCEPTED", read: true }
            : n,
        ),
      })).map((u) =>
        u.phoneNumber === note.fromPhone
          ? {
              ...u,
              tokenBalance: u.tokenBalance + note.amount,
              notifications: [
                {
                  id: makeId("n"),
                  type: "REQUEST_ACCEPTED",
                  fromPhone: action.userPhone,
                  toPhone: note.fromPhone,
                  amount: note.amount,
                  status: "ACCEPTED",
                  createdAt: action.createdAt,
                  read: false,
                },
                ...u.notifications,
              ],
            }
          : u,
      );
    }
    case "DECLINE_TOKEN_REQUEST": {
      const note = state
        .find((u) => u.phoneNumber === action.userPhone)
        ?.notifications.find((n) => n.id === action.notificationId);
      if (!note) return state;
      return upd(action.userPhone, (u) => ({
        ...u,
        notifications: u.notifications.map((n) =>
          n.id === action.notificationId
            ? { ...n, status: "DECLINED", read: true }
            : n,
        ),
      })).map((u) =>
        u.phoneNumber === note.fromPhone
          ? {
              ...u,
              notifications: [
                {
                  id: makeId("n"),
                  type: "REQUEST_DECLINED",
                  fromPhone: action.userPhone,
                  toPhone: note.fromPhone,
                  amount: note.amount,
                  status: "DECLINED",
                  createdAt: action.createdAt,
                  read: false,
                },
                ...u.notifications,
              ],
            }
          : u,
      );
    }
    case "CREDIT_TOKENS":
      return upd(action.userPhone, (u) => ({
        ...u,
        tokenBalance: u.tokenBalance + action.amount,
      }));
    default:
      return state;
  }
}

const NAV_ITEMS: {
  id: WalletTab;
  label: string;
  icon: React.ReactNode;
  desc: string;
}[] = [
  {
    id: "send",
    label: "Send",
    icon: <Send size={16} />,
    desc: "Transfer tokens",
  },
  {
    id: "request",
    label: "Request",
    icon: <Hand size={16} />,
    desc: "Ask for tokens",
  },
  {
    id: "redeem",
    label: "Redeem",
    icon: <Tag size={16} />,
    desc: "Use a coupon",
  },
  {
    id: "history",
    label: "History",
    icon: <History size={16} />,
    desc: "All transactions",
  },
];

const TONE_CONFIG: Record<
  string,
  { bg: string; text: string; badge: string; label: string }
> = {
  bronze: { bg: "#fef3c7", text: "#92400e", badge: "#f59e0b", label: "Bronze" },
  silver: { bg: "#f1f5f9", text: "#475569", badge: "#94a3b8", label: "Silver" },
  gold: { bg: "#fffbeb", text: "#78350f", badge: "#f59e0b", label: "Gold" },
  diamond: {
    bg: "#eff6ff",
    text: "#1e3a5f",
    badge: "#3b82f6",
    label: "Diamond",
  },
};

const KIND_META: Record<string, { color: string; bg: string; symbol: string }> =
  {
    purchase: { color: "#7c3aed", bg: "#f5f3ff", symbol: "↓" },
    redeem: { color: "#059669", bg: "#ecfdf5", symbol: "+" },
    debit: { color: "#dc2626", bg: "#fef2f2", symbol: "−" },
    credit: { color: "#059669", bg: "#ecfdf5", symbol: "+" },
    transfer: { color: "#0369a1", bg: "#eff6ff", symbol: "→" },
  };

export default function WalletCouponPanel({
  onCloseAction,
}: {
  onCloseAction?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<WalletTab>("send");
  const [users, dispatch] = useReducer(usersReducer, INITIAL_USERS);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);
  const [redeemInput, setRedeemInput] = useState("");
  const [toast, setToast] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const [sendPhone, setSendPhone] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [requestPhone, setRequestPhone] = useState("");
  const [requestAmount, setRequestAmount] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const currentUser = useMemo(
    () => users.find((u) => u.phoneNumber === CURRENT_USER_PHONE) ?? users[0],
    [users],
  );
  const [displayBalance, setDisplayBalance] = useState(
    currentUser.tokenBalance,
  );
  const balRef = useRef(displayBalance);
  useEffect(() => {
    balRef.current = displayBalance;
  }, [displayBalance]);
  useEffect(() => {
    const s = balRef.current,
      e = currentUser.tokenBalance;
    if (s === e) return;
    let t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / 500, 1);
      setDisplayBalance(
        Math.round(s + (e - s) * (p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p)),
      );
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [currentUser.tokenBalance]);

  useEffect(() => {
    if (!sendSuccess) return;
    const t = setTimeout(() => setSendSuccess(false), 3000);
    return () => clearTimeout(t);
  }, [sendSuccess]);
  useEffect(() => {
    if (!requestSuccess) return;
    const t = setTimeout(() => setRequestSuccess(false), 3000);
    return () => clearTimeout(t);
  }, [requestSuccess]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const sortedCoupons = useMemo(
    () =>
      [...coupons].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [coupons],
  );
  const activeCoupons = sortedCoupons.filter((c) => c.status === "Active");
  const packageCount = COUPON_PACKAGES.length;
  const nSend = normalizePhone(sendPhone),
    nReq = normalizePhone(requestPhone);
  const resolvedSend = users.find((u) => u.phoneNumber === nSend);
  const resolvedReq = users.find((u) => u.phoneNumber === nReq);
  const sendAmt = Number(sendAmount),
    reqAmt = Number(requestAmount);
  const balAfter = Number.isFinite(sendAmt)
    ? currentUser.tokenBalance - sendAmt
    : currentUser.tokenBalance;
  const pendingReqs = useMemo(
    () =>
      currentUser.notifications
        .filter((n) => n.type === "TOKEN_REQUEST" && n.status === "PENDING")
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [currentUser.notifications],
  );

  function addTx(tx: Tx) {
    setHistory((p) => [tx, ...p]);
  }
  function name(phone: string) {
    return users.find((u) => u.phoneNumber === phone)?.name ?? phone;
  }

  function redeemCoupon() {
    const code = redeemInput.trim().toUpperCase();
    if (!code) {
      setToast({ kind: "error", message: "Enter a coupon code." });
      return;
    }
    const t = coupons.find((c) => c.code === code);
    if (!t) {
      setToast({ kind: "error", message: "Invalid code." });
      return;
    }
    if (t.status === "Used") {
      setToast({ kind: "error", message: "Already used." });
      return;
    }
    const now = new Date().toISOString();
    setCoupons((p) =>
      p.map((c) =>
        c.code === code ? { ...c, status: "Used", redeemedAt: now } : c,
      ),
    );
    dispatch({
      type: "CREDIT_TOKENS",
      userPhone: currentUser.phoneNumber,
      amount: t.tokens,
    });
    addTx({
      id: makeId("t"),
      label: `Redeemed · ${t.packageName}`,
      kind: "redeem",
      at: now,
      tokenChange: t.tokens,
      lkrAmount: t.lkr,
    });
    setRedeemInput("");
    setToast({
      kind: "success",
      message: `+${t.tokens.toLocaleString()} tokens credited`,
    });
  }

  function handleSend() {
    setSendError(null);
    if (!nSend) {
      setSendError("Enter a phone number.");
      return;
    }
    if (nSend === currentUser.phoneNumber) {
      setSendError("Can't send to yourself.");
      return;
    }
    if (!resolvedSend) {
      setSendError("Recipient not found.");
      return;
    }
    if (!Number.isFinite(sendAmt) || sendAmt <= 0) {
      setSendError("Enter a valid amount.");
      return;
    }
    if (sendAmt > currentUser.tokenBalance) {
      setSendError("Insufficient balance.");
      return;
    }
    const now = new Date().toISOString();
    dispatch({
      type: "SEND_TOKENS",
      fromPhone: currentUser.phoneNumber,
      toPhone: resolvedSend.phoneNumber,
      amount: sendAmt,
      createdAt: now,
    });
    addTx({
      id: makeId("t"),
      label: `Sent to ${resolvedSend.name}`,
      kind: "transfer",
      at: now,
      tokenChange: -sendAmt,
    });
    setSendSuccess(true);
    setSendPhone("");
    setSendAmount("");
  }

  function handleRequest() {
    setRequestError(null);
    if (!nReq) {
      setRequestError("Enter a phone number.");
      return;
    }
    if (nReq === currentUser.phoneNumber) {
      setRequestError("Can't request from yourself.");
      return;
    }
    if (!resolvedReq) {
      setRequestError("User not found.");
      return;
    }
    if (!Number.isFinite(reqAmt) || reqAmt <= 0) {
      setRequestError("Enter a valid amount.");
      return;
    }
    const now = new Date().toISOString();
    dispatch({
      type: "REQUEST_TOKENS",
      fromPhone: currentUser.phoneNumber,
      toPhone: resolvedReq.phoneNumber,
      amount: reqAmt,
      message: requestMessage.trim() || undefined,
      createdAt: now,
    });
    addTx({
      id: makeId("t"),
      label: `Request to ${resolvedReq.name}`,
      kind: "transfer",
      at: now,
      tokenChange: 0,
    });
    setRequestSuccess(true);
    setRequestPhone("");
    setRequestAmount("");
    setRequestMessage("");
  }

  function acceptReq(note: Notification) {
    if (note.amount > currentUser.tokenBalance) {
      setToast({ kind: "error", message: "Insufficient balance." });
      return;
    }
    const now = new Date().toISOString();
    dispatch({
      type: "ACCEPT_TOKEN_REQUEST",
      userPhone: currentUser.phoneNumber,
      notificationId: note.id,
      createdAt: now,
    });
    addTx({
      id: makeId("t"),
      label: `Paid · ${name(note.fromPhone)}`,
      kind: "debit",
      at: now,
      tokenChange: -note.amount,
    });
  }
  function declineReq(note: Notification) {
    dispatch({
      type: "DECLINE_TOKEN_REQUEST",
      userPhone: currentUser.phoneNumber,
      notificationId: note.id,
      createdAt: new Date().toISOString(),
    });
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)!;

  return (
    <div className="wp-root">
      {/* ── Left sidebar (desktop only) ── */}
      <aside className="wp-sidebar">
        <div className="wp-account">
          <div className="wp-avatar">{currentUser.name.charAt(0)}</div>
          <div className="wp-account-info">
            <p className="wp-account-name">{currentUser.name}</p>
            <p className="wp-account-phone">{currentUser.phoneNumber}</p>
          </div>
        </div>

        <div className="wp-bal-block">
          <p className="wp-bal-label">Token Balance</p>
          <p className="wp-bal-num">{displayBalance.toLocaleString()}</p>
          <p className="wp-bal-sub">
            {formatLkr(tokenToLkr(currentUser.tokenBalance))}
          </p>
          <div className="wp-bal-pills">
            <div className="wp-pill green">
              <Zap size={11} />
              {activeCoupons.length} active
            </div>
            <div className="wp-pill blue">
              <TrendingUp size={11} />
              {packageCount} pkgs
            </div>
          </div>
        </div>

        <nav className="wp-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`wp-nav-item${activeTab === item.id ? " active" : ""}`}
              type="button"
              onClick={() => setActiveTab(item.id)}
            >
              <span className="wp-nav-icon">{item.icon}</span>
              <span className="wp-nav-text">
                <span className="wp-nav-label">{item.label}</span>
                <span className="wp-nav-desc">{item.desc}</span>
              </span>
              {activeTab === item.id && <span className="wp-nav-arrow">›</span>}
            </button>
          ))}
        </nav>

        <button
          className="wp-buy-cta"
          type="button"
          onClick={() => {
            onCloseAction?.();
            if (typeof window !== "undefined")
              window.dispatchEvent(
                new CustomEvent("wallet-open-landing-coupons"),
              );
          }}
        >
          <span className="wp-buy-icon">＋</span>
          Buy More Tokens
        </button>
      </aside>

      {/* ── Mobile header (mobile only) ── */}
      <div className="wp-mobile-header">
        <div className="wp-mobile-user">
          <div className="wp-avatar sm">{currentUser.name.charAt(0)}</div>
          <div>
            <p className="wp-account-name">{currentUser.name}</p>
            <p className="wp-account-phone">{currentUser.phoneNumber}</p>
          </div>
        </div>
        <div className="wp-mobile-balance">
          <p className="wp-mobile-bal-num">
            {displayBalance.toLocaleString()}
            <span className="wp-mobile-bal-unit"> TKN</span>
          </p>
          <p className="wp-mobile-bal-lkr">
            {formatLkr(tokenToLkr(currentUser.tokenBalance))}
          </p>
        </div>
        <button
          className="wp-mobile-buy"
          type="button"
          onClick={() => {
            onCloseAction?.();
            if (typeof window !== "undefined")
              window.dispatchEvent(
                new CustomEvent("wallet-open-landing-coupons"),
              );
          }}
        >
          + Buy
        </button>
      </div>

      {/* ── Main content ── */}
      <main className="wp-main">
        {/* Desktop top bar */}
        <div className="wp-topbar">
          <div>
            <p className="wp-topbar-title">{activeNav.label}</p>
            <p className="wp-topbar-desc">{activeNav.desc}</p>
          </div>
          <div className="wp-user-chip">
            <div className="wp-user-avatar">{currentUser.name.charAt(0)}</div>
            <div className="wp-user-meta">
              <p className="wp-user-name">{currentUser.name}</p>
              <p className="wp-user-phone">{currentUser.phoneNumber}</p>
            </div>
          </div>
          {pendingReqs.length > 0 && (
            <div className="wp-alert-inline">
              <div className="wp-alert-pulse" />
              <span>
                {name(pendingReqs[0].fromPhone)} wants{" "}
                <strong>{pendingReqs[0].amount.toLocaleString()} TKN</strong>
              </span>
              <button
                className="wp-inline-accept"
                onClick={() => acceptReq(pendingReqs[0])}
                type="button"
              >
                Accept
              </button>
              <button
                className="wp-inline-decline"
                onClick={() => declineReq(pendingReqs[0])}
                type="button"
              >
                Decline
              </button>
            </div>
          )}
        </div>

        {/* Mobile section title */}
        <div className="wp-mobile-section-title">
          <span className="wp-mobile-section-icon">{activeNav.icon}</span>
          <span>{activeNav.label}</span>
          {pendingReqs.length > 0 && (
            <div className="wp-mobile-alert">
              <div className="wp-alert-pulse" />
              <span>
                {name(pendingReqs[0].fromPhone)} wants{" "}
                <strong>{pendingReqs[0].amount.toLocaleString()} TKN</strong>
              </span>
              <button
                className="wp-inline-accept"
                onClick={() => acceptReq(pendingReqs[0])}
                type="button"
              >
                ✓
              </button>
              <button
                className="wp-inline-decline"
                onClick={() => declineReq(pendingReqs[0])}
                type="button"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Panel content */}
        <div className="wp-content">
          {/* SEND */}
          {activeTab === "send" && (
            <div className="wp-fade wp-form-layout">
              <div className="wp-form-area">
                <div className="wp-field-group">
                  <label className="wp-label">Recipient phone number</label>
                  <div className="wp-phone-row">
                    <select className="wp-select">
                      <option value="+94">🇱🇰 +94</option>
                    </select>
                    <input
                      className="wp-input"
                      value={sendPhone}
                      onChange={(e) => setSendPhone(e.target.value)}
                      placeholder="77 123 4567"
                    />
                  </div>
                  {sendPhone && (
                    <p className={`wp-resolve ${resolvedSend ? "ok" : "bad"}`}>
                      {resolvedSend
                        ? `✓  ${resolvedSend.name}`
                        : "No user found with this number"}
                    </p>
                  )}
                </div>
                <div className="wp-field-group">
                  <label className="wp-label">
                    Amount to send{" "}
                    <span className="wp-label-hint">
                      · {currentUser.tokenBalance.toLocaleString()} TKN
                      available
                    </span>
                  </label>
                  <input
                    className="wp-input large mono"
                    value={sendAmount}
                    onChange={(e) =>
                      setSendAmount(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder="0"
                    inputMode="numeric"
                  />
                </div>
                {sendError && <p className="wp-err">{sendError}</p>}
                <button
                  className="wp-action-btn"
                  type="button"
                  onClick={handleSend}
                >
                  <Send size={15} /> Send Tokens
                </button>
                {sendSuccess && (
                  <div className="wp-success">
                    <CheckCircle2 size={18} />
                    Transfer queued — recipient will be notified.
                  </div>
                )}
              </div>

              <div className="wp-summary-panel">
                <p className="wp-summary-title">Transfer Summary</p>
                <div className="wp-summary-rows">
                  <div className="wp-summary-row">
                    <span>To</span>
                    <strong>{resolvedSend?.name ?? "—"}</strong>
                  </div>
                  <div className="wp-summary-row">
                    <span>Sending</span>
                    <strong className="mono">
                      {sendAmt > 0 ? sendAmt.toLocaleString() : "—"} TKN
                    </strong>
                  </div>
                  <div className="wp-summary-row">
                    <span>≈ Value</span>
                    <strong>
                      {sendAmt > 0 ? formatLkr(tokenToLkr(sendAmt)) : "—"}
                    </strong>
                  </div>
                  <div className="wp-summary-divider" />
                  <div className="wp-summary-row total">
                    <span>Remaining</span>
                    <strong className="mono">
                      {balAfter.toLocaleString()} TKN
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REQUEST */}
          {activeTab === "request" && (
            <div className="wp-fade wp-form-layout">
              <div className="wp-form-area">
                <div className="wp-field-group">
                  <label className="wp-label">Request from</label>
                  <div className="wp-phone-row">
                    <select className="wp-select">
                      <option value="+94">🇱🇰 +94</option>
                    </select>
                    <input
                      className="wp-input"
                      value={requestPhone}
                      onChange={(e) => setRequestPhone(e.target.value)}
                      placeholder="77 123 4567"
                    />
                  </div>
                  {requestPhone && (
                    <p className={`wp-resolve ${resolvedReq ? "ok" : "bad"}`}>
                      {resolvedReq ? `✓  ${resolvedReq.name}` : "No user found"}
                    </p>
                  )}
                </div>
                <div className="wp-field-group">
                  <label className="wp-label">Token amount</label>
                  <input
                    className="wp-input large mono"
                    value={requestAmount}
                    onChange={(e) =>
                      setRequestAmount(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder="0"
                    inputMode="numeric"
                  />
                </div>
                <div className="wp-field-group">
                  <label className="wp-label">
                    Note <span className="wp-label-hint">· optional</span>
                  </label>
                  <input
                    className="wp-input"
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    placeholder="e.g. for the auction bid"
                  />
                </div>
                {requestError && <p className="wp-err">{requestError}</p>}
                <button
                  className="wp-action-btn"
                  type="button"
                  onClick={handleRequest}
                >
                  <ArrowRight size={15} /> Send Request
                </button>
                {requestSuccess && (
                  <div className="wp-success">
                    <CheckCircle2 size={18} />
                    Request sent — you&apos;ll be notified of their response.
                  </div>
                )}
              </div>

              <div className="wp-summary-panel">
                <p className="wp-summary-title">Request Preview</p>
                <div className="wp-summary-rows">
                  <div className="wp-summary-row">
                    <span>From</span>
                    <strong>{resolvedReq?.name ?? "—"}</strong>
                  </div>
                  <div className="wp-summary-row">
                    <span>Requesting</span>
                    <strong className="mono">
                      {reqAmt > 0 ? reqAmt.toLocaleString() : "—"} TKN
                    </strong>
                  </div>
                  <div className="wp-summary-row">
                    <span>≈ Value</span>
                    <strong>
                      {reqAmt > 0 ? formatLkr(tokenToLkr(reqAmt)) : "—"}
                    </strong>
                  </div>
                  {requestMessage.trim() && (
                    <>
                      <div className="wp-summary-divider" />
                      <div className="wp-summary-row">
                        <span>Note</span>
                        <em style={{ color: "#6b7280" }}>{requestMessage}</em>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* REDEEM */}
          {activeTab === "redeem" && (
            <div className="wp-fade">
              <div className="wp-redeem-card">
                <div className="wp-redeem-icon">
                  <Tag size={22} />
                </div>
                <div className="wp-redeem-body">
                  <p className="wp-redeem-title">Enter your coupon code</p>
                  <p className="wp-redeem-hint">Format: XXX-XXXX-XXXX</p>
                  <div className="wp-redeem-row">
                    <input
                      className="wp-input mono"
                      value={redeemInput}
                      onChange={(e) =>
                        setRedeemInput(e.target.value.toUpperCase())
                      }
                      placeholder="GLD-XKQP-7R2M"
                    />
                    <button
                      className="wp-redeem-btn"
                      type="button"
                      onClick={redeemCoupon}
                    >
                      Redeem
                    </button>
                  </div>
                </div>
              </div>

              {activeCoupons.length > 0 && (
                <>
                  <p className="wp-sub-label">Or tap a coupon to autofill</p>
                  <div className="wp-autofill-list">
                    {activeCoupons.map((c) => {
                      const tc = TONE_CONFIG[c.tone] ?? TONE_CONFIG.silver;
                      return (
                        <button
                          key={c.id}
                          className="wp-autofill-item"
                          type="button"
                          onClick={() => setRedeemInput(c.code)}
                          style={{ "--tc-badge": tc.badge } as CSSProperties}
                        >
                          <span
                            className="wp-af-dot"
                            style={{ background: tc.badge }}
                          />
                          <span className="wp-af-name">{c.packageName}</span>
                          <span className="wp-af-code mono">{c.code}</span>
                          <span className="wp-af-val mono">
                            {c.tokens.toLocaleString()} TKN
                          </span>
                          <span className="wp-af-arrow">›</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* HISTORY */}
          {activeTab === "history" && (
            <div className="wp-fade">
              {history.length === 0 && (
                <div className="wp-empty">
                  <History size={32} />
                  <p>No transactions yet.</p>
                </div>
              )}
              <div className="wp-tx-list">
                {history.map((tx) => {
                  const dt = formatDateTime(tx.at);
                  const km = KIND_META[tx.kind] ?? KIND_META.credit;
                  const signed =
                    tx.tokenChange > 0
                      ? `+${tx.tokenChange.toLocaleString()}`
                      : tx.tokenChange < 0
                      ? tx.tokenChange.toLocaleString()
                      : null;
                  return (
                    <div key={tx.id} className="wp-tx">
                      <div
                        className="wp-tx-icon"
                        style={{ background: km.bg, color: km.color }}
                      >
                        {km.symbol}
                      </div>
                      <div className="wp-tx-info">
                        <p className="wp-tx-name">{tx.label}</p>
                        <p className="wp-tx-when">
                          {dt.date} · {dt.time}
                        </p>
                      </div>
                      <div className="wp-tx-amounts">
                        {signed && (
                          <p
                            className="wp-tx-tok mono"
                            style={{ color: km.color }}
                          >
                            {signed} TKN
                          </p>
                        )}
                        {tx.lkrAmount != null && (
                          <p className="wp-tx-lkr">{formatLkr(tx.lkrAmount)}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Mobile bottom tab bar ── */}
      <nav className="wp-bottom-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`wp-bottom-tab${activeTab === item.id ? " active" : ""}`}
            type="button"
            onClick={() => setActiveTab(item.id)}
          >
            <span className="wp-bottom-tab-icon">{item.icon}</span>
            <span className="wp-bottom-tab-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Toast */}
      {toast && (
        <div className={`wp-toast ${toast.kind}`}>
          {toast.kind === "success" && <CheckCircle2 size={14} />}
          {toast.message}
        </div>
      )}

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700;9..144,900&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap");

        /* ─────────────────────────────────────────────────
           ROOT — desktop two-column, mobile single-column
        ───────────────────────────────────────────────── */
        .wp-root {
          display: grid;
          grid-template-columns: 320px 1fr;
          grid-template-rows: 1fr;
          grid-template-areas: "sidebar main";
          min-height: 600px;
          background: #fafaf8;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid #e5e3de;
          box-shadow: 0 8px 48px rgba(0, 0, 0, 0.08),
            0 2px 8px rgba(0, 0, 0, 0.04);
          font-family: "Space Grotesk", sans-serif;
          color: #1a1916;
          max-width: 1600px;
          width: 100%;
          margin: 0 auto;
          position: relative;
        }

        /* ─────────────────────────────────────────────────
           SIDEBAR (desktop)
        ───────────────────────────────────────────────── */
        .wp-sidebar {
          grid-area: sidebar;
          background: #fff;
          border-right: 1px solid #e8e6e1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .wp-account {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 20px 16px;
          border-bottom: 1px solid #f0ede8;
        }
        .wp-avatar {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: linear-gradient(135deg, #d4a853, #c49040);
          color: #fff;
          font-family: "Fraunces", serif;
          font-size: 1.1rem;
          font-weight: 900;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(196, 144, 64, 0.35);
        }
        .wp-avatar.sm {
          width: 36px;
          height: 36px;
          font-size: 0.95rem;
          border-radius: 10px;
        }
        .wp-account-name {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 600;
          color: #1a1916;
        }
        .wp-account-phone {
          margin: 2px 0 0;
          font-size: 0.72rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }

        .wp-bal-block {
          padding: 20px;
          border-bottom: 1px solid #f0ede8;
          background: linear-gradient(160deg, #fffdf7 0%, #faf8f2 100%);
        }
        .wp-bal-label {
          margin: 0;
          font-size: 0.67rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #b5b0a4;
        }
        .wp-bal-num {
          margin: 4px 0 0;
          font-family: "Fraunces", serif;
          font-size: 2.4rem;
          font-weight: 900;
          color: #1a1916;
          line-height: 1;
          letter-spacing: -0.03em;
          font-variant-numeric: tabular-nums;
        }
        .wp-bal-sub {
          margin: 6px 0 0;
          font-size: 0.78rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }
        .wp-bal-pills {
          display: flex;
          gap: 6px;
          margin-top: 12px;
        }
        .wp-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 99px;
          font-size: 0.68rem;
          font-weight: 600;
        }
        .wp-pill.green {
          background: #dcfce7;
          color: #15803d;
        }
        .wp-pill.blue {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .wp-nav {
          flex: 1;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          overflow-y: auto;
        }
        .wp-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: #6b6860;
          cursor: pointer;
          text-align: left;
          transition: all 0.15s;
          font-family: inherit;
        }
        .wp-nav-item:hover {
          background: #f5f3ee;
          color: #1a1916;
        }
        .wp-nav-item.active {
          background: #1a1916;
          color: #fff;
        }
        .wp-nav-icon {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .wp-nav-item:not(.active) .wp-nav-icon {
          background: #f0ede8;
          color: #6b6860;
        }
        .wp-nav-item.active .wp-nav-icon {
          background: rgba(255, 255, 255, 0.1);
        }
        .wp-nav-text {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .wp-nav-label {
          font-size: 0.85rem;
          font-weight: 600;
          line-height: 1;
        }
        .wp-nav-desc {
          font-size: 0.7rem;
          opacity: 0.6;
          line-height: 1;
          margin-top: 2px;
        }
        .wp-nav-arrow {
          font-size: 1.1rem;
          opacity: 0.5;
        }

        .wp-buy-cta {
          margin: 10px;
          padding: 12px 16px;
          border-radius: 10px;
          background: linear-gradient(135deg, #d4a853, #c49040);
          color: #fff;
          border: none;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: opacity 0.18s, transform 0.15s;
          box-shadow: 0 4px 16px rgba(196, 144, 64, 0.3);
        }
        .wp-buy-cta:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        .wp-buy-icon {
          font-size: 1.1rem;
          line-height: 1;
        }

        /* ─────────────────────────────────────────────────
           MOBILE HEADER (hidden on desktop)
        ───────────────────────────────────────────────── */
        .wp-mobile-header {
          display: none;
          grid-area: mheader;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          background: #fff;
          border-bottom: 1px solid #e8e6e1;
        }
        .wp-mobile-user {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 0;
        }
        .wp-mobile-balance {
          text-align: right;
          flex-shrink: 0;
        }
        .wp-mobile-bal-num {
          margin: 0;
          font-family: "Fraunces", serif;
          font-size: 1.35rem;
          font-weight: 900;
          color: #1a1916;
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .wp-mobile-bal-unit {
          font-size: 0.75rem;
          font-weight: 600;
          color: #b5b0a4;
          font-family: "DM Sans", sans-serif;
        }
        .wp-mobile-bal-lkr {
          margin: 2px 0 0;
          font-size: 0.68rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }
        .wp-mobile-buy {
          flex-shrink: 0;
          padding: 8px 14px;
          border-radius: 8px;
          background: linear-gradient(135deg, #d4a853, #c49040);
          color: #fff;
          border: none;
          font-family: "Fraunces", serif;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(196, 144, 64, 0.3);
        }

        /* ─────────────────────────────────────────────────
           MAIN
        ───────────────────────────────────────────────── */
        .wp-main {
          grid-area: main;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .wp-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 22px 28px 18px;
          border-bottom: 1px solid #e8e6e1;
          background: #fff;
          gap: 16px;
          flex-wrap: wrap;
        }
        .wp-topbar-title {
          margin: 0;
          font-family: "Fraunces", serif;
          font-size: 1.4rem;
          font-weight: 700;
          color: #1a1916;
          letter-spacing: -0.02em;
        }
        .wp-topbar-desc {
          margin: 3px 0 0;
          font-size: 0.78rem;
          color: #9c9889;
        }
        .wp-user-chip {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid #e8e6e1;
          background: #fff;
        }
        .wp-user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: linear-gradient(135deg, #d4a853, #c49040);
          color: #fff;
          font-family: "Fraunces", serif;
          font-weight: 900;
          display: grid;
          place-items: center;
          font-size: 0.9rem;
        }
        .wp-user-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
          line-height: 1.1;
        }
        .wp-user-name {
          margin: 0;
          font-size: 0.78rem;
          font-weight: 700;
          color: #1a1916;
        }
        .wp-user-phone {
          margin: 0;
          font-size: 0.68rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }

        .wp-alert-inline {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 0.8rem;
          color: #78350f;
          flex-wrap: wrap;
        }
        .wp-alert-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #f59e0b;
          box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.25);
          flex-shrink: 0;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0%,
          100% {
            box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.25);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.1);
          }
        }
        .wp-inline-accept,
        .wp-inline-decline {
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.74rem;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .wp-inline-accept {
          background: #15803d;
          border: none;
          color: #fff;
        }
        .wp-inline-decline {
          background: transparent;
          border: 1px solid #fca5a5;
          color: #dc2626;
        }

        /* Mobile section title (visible only on mobile) */
        .wp-mobile-section-title {
          display: none;
          align-items: center;
          gap: 8px;
          padding: 14px 16px 10px;
          font-family: "Fraunces", serif;
          font-size: 1.15rem;
          font-weight: 700;
          color: #1a1916;
          border-bottom: 1px solid #f0ede8;
          background: #fff;
          flex-wrap: wrap;
        }
        .wp-mobile-section-icon {
          color: #c49040;
          display: flex;
          align-items: center;
        }
        .wp-mobile-alert {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 0.75rem;
          color: #78350f;
          font-family: "DM Sans", sans-serif;
          font-weight: 400;
        }

        .wp-content {
          flex: 1;
          padding: 24px 28px;
          overflow-y: auto;
        }

        .wp-fade {
          animation: fIn 0.2s ease;
        }
        @keyframes fIn {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .wp-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 60px 0;
          color: #b5b0a4;
          text-align: center;
        }
        .wp-empty p {
          margin: 0;
          font-size: 0.9rem;
        }

        /* ─── Forms ─── */
        .wp-form-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
          align-items: start;
        }
        .wp-form-area {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .wp-field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .wp-label {
          font-size: 0.78rem;
          font-weight: 600;
          color: #6b6860;
        }
        .wp-label-hint {
          font-weight: 400;
          color: #b5b0a4;
        }
        .wp-phone-row {
          display: grid;
          grid-template-columns: 100px 1fr;
          gap: 8px;
        }
        .wp-select,
        .wp-input {
          background: #fff;
          border: 1px solid #e0ddd8;
          color: #1a1916;
          border-radius: 9px;
          padding: 10px 14px;
          font-family: inherit;
          font-size: 0.88rem;
          outline: none;
          width: 100%;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .wp-select:focus,
        .wp-input:focus {
          border-color: #c49040;
          box-shadow: 0 0 0 3px rgba(196, 144, 64, 0.12);
        }
        .wp-input.large {
          font-size: 1.4rem;
          padding: 12px 16px;
          font-family: "Fraunces", serif;
          font-weight: 700;
        }
        .wp-input.mono {
          font-family: "DM Mono", monospace;
          letter-spacing: 0.06em;
        }
        .wp-resolve {
          margin: 0;
          font-size: 0.74rem;
          font-weight: 600;
        }
        .wp-resolve.ok {
          color: #15803d;
        }
        .wp-resolve.bad {
          color: #dc2626;
        }
        .wp-err {
          margin: 0;
          font-size: 0.8rem;
          color: #dc2626;
          font-weight: 600;
        }

        .wp-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #1a1916;
          color: #fff;
          border: none;
          padding: 12px 22px;
          border-radius: 10px;
          font-family: "Fraunces", serif;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.18s, transform 0.15s;
          align-self: flex-start;
        }
        .wp-action-btn:hover {
          background: #2d2b27;
          transform: translateY(-1px);
        }
        .wp-success {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 9px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
          font-size: 0.82rem;
          font-weight: 600;
          animation: fIn 0.25s ease;
        }

        .wp-summary-panel {
          background: #fff;
          border: 1px solid #e8e6e1;
          border-radius: 12px;
          padding: 18px;
        }
        .wp-summary-title {
          margin: 0 0 14px;
          font-size: 0.95rem;
          font-weight: 700;
          color: #1a1916;
        }
        .wp-summary-rows {
          display: flex;
          flex-direction: column;
        }
        .wp-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 9px 0;
          border-bottom: 1px solid #f0ede8;
          font-size: 0.82rem;
        }
        .wp-summary-row:last-child {
          border-bottom: none;
        }
        .wp-summary-row span {
          color: #9c9889;
          font-weight: 500;
        }
        .wp-summary-row strong {
          font-weight: 700;
          color: #1a1916;
          font-size: 0.8rem;
        }
        .wp-summary-row.total strong {
          color: #c49040;
          font-size: 0.9rem;
        }
        .wp-summary-divider {
          height: 1px;
          background: #e8e6e1;
          margin: 4px 0;
        }

        /* ─── Redeem ─── */
        .wp-redeem-card {
          background: #fff;
          border: 1px solid #e8e6e1;
          border-radius: 14px;
          padding: 24px;
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 20px;
        }
        .wp-redeem-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #fffbeb;
          color: #c49040;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid #fde68a;
        }
        .wp-redeem-body {
          flex: 1;
        }
        .wp-redeem-title {
          margin: 0 0 2px;
          font-family: "Fraunces", serif;
          font-size: 1rem;
          font-weight: 700;
        }
        .wp-redeem-hint {
          margin: 0 0 12px;
          font-size: 0.75rem;
          color: #9c9889;
        }
        .wp-redeem-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 8px;
        }
        .wp-redeem-btn {
          background: #1a1916;
          color: #fff;
          border: none;
          padding: 10px 20px;
          border-radius: 9px;
          font-family: "Fraunces", serif;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.15s;
        }
        .wp-redeem-btn:hover {
          background: #2d2b27;
        }
        .wp-sub-label {
          margin: 0 0 12px;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          color: #b5b0a4;
        }
        .wp-autofill-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .wp-autofill-item {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #fff;
          border: 1px solid #e8e6e1;
          border-radius: 9px;
          padding: 12px 14px;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.15s;
          text-align: left;
        }
        .wp-autofill-item:hover {
          border-color: var(--tc-badge, #c49040);
          background: #fafaf8;
        }
        .wp-af-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .wp-af-name {
          flex: 1;
          font-size: 0.85rem;
          font-weight: 600;
          color: #1a1916;
        }
        .wp-af-code {
          font-size: 0.75rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }
        .wp-af-val {
          font-size: 0.82rem;
          font-weight: 700;
          font-family: "DM Mono", monospace;
          color: #1a1916;
        }
        .wp-af-arrow {
          color: #c5c2bc;
          font-size: 1rem;
        }

        /* ─── History ─── */
        .wp-tx-list {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .wp-tx {
          display: flex;
          align-items: center;
          gap: 14px;
          background: #fff;
          border: 1px solid #e8e6e1;
          border-radius: 10px;
          padding: 14px 16px;
          transition: border-color 0.15s;
        }
        .wp-tx:hover {
          border-color: #ccc9c2;
        }
        .wp-tx-icon {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          font-size: 1rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .wp-tx-info {
          flex: 1;
          min-width: 0;
        }
        .wp-tx-name {
          margin: 0;
          font-size: 0.88rem;
          font-weight: 600;
          color: #1a1916;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wp-tx-when {
          margin: 3px 0 0;
          font-size: 0.72rem;
          color: #b5b0a4;
          font-family: "DM Mono", monospace;
        }
        .wp-tx-amounts {
          text-align: right;
          flex-shrink: 0;
        }
        .wp-tx-tok {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 700;
          font-family: "DM Mono", monospace;
        }
        .wp-tx-lkr {
          margin: 2px 0 0;
          font-size: 0.72rem;
          color: #9c9889;
          font-family: "DM Mono", monospace;
        }

        /* ─────────────────────────────────────────────────
           MOBILE BOTTOM TAB BAR (hidden on desktop)
        ───────────────────────────────────────────────── */
        .wp-bottom-nav {
          display: none;
        }

        /* ─── Toast ─── */
        .wp-toast {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 9px;
          font-size: 0.82rem;
          font-weight: 600;
          z-index: 9999;
          white-space: nowrap;
          animation: slideUp 0.22s ease;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }
        .wp-toast.success {
          background: #fff;
          border: 1px solid #bbf7d0;
          color: #15803d;
        }
        .wp-toast.error {
          background: #fff;
          border: 1px solid #fca5a5;
          color: #dc2626;
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }
        .mono {
          font-family: "DM Mono", monospace !important;
        }

        /* ─────────────────────────────────────────────────
           DARK THEME
        ───────────────────────────────────────────────── */
        :global(.dark) .wp-root {
          background: #0b111a;
          border-color: #1f2937;
          color: #e5e7eb;
          box-shadow: 0 12px 60px rgba(0, 0, 0, 0.5);
        }
        :global(.dark) .wp-sidebar {
          background: #0f1627;
          border-right-color: #1f2937;
        }
        :global(.dark) .wp-account {
          border-bottom-color: #1f2937;
        }
        :global(.dark) .wp-account-name {
          color: #f3f4f6;
        }
        :global(.dark) .wp-account-phone {
          color: #94a3b8;
        }
        :global(.dark) .wp-bal-block {
          background: linear-gradient(160deg, #0f1627 0%, #0b111a 100%);
          border-bottom-color: #1f2937;
        }
        :global(.dark) .wp-bal-label {
          color: #94a3b8;
        }
        :global(.dark) .wp-bal-num {
          color: #f3f4f6;
        }
        :global(.dark) .wp-bal-sub {
          color: #9ca3af;
        }
        :global(.dark) .wp-pill.green {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
        }
        :global(.dark) .wp-pill.blue {
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
        }
        :global(.dark) .wp-nav-item {
          color: #cbd5f5;
        }
        :global(.dark) .wp-nav-item:hover {
          background: rgba(255, 255, 255, 0.04);
          color: #f3f4f6;
        }
        :global(.dark) .wp-nav-item.active {
          background: #111827;
          color: #fff;
        }
        :global(.dark) .wp-nav-item:not(.active) .wp-nav-icon {
          background: rgba(255, 255, 255, 0.06);
          color: #cbd5f5;
        }
        :global(.dark) .wp-buy-cta {
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
        }
        :global(.dark) .wp-topbar {
          background: #0f1627;
          border-bottom-color: #1f2937;
        }
        :global(.dark) .wp-topbar-title {
          color: #f3f4f6;
        }
        :global(.dark) .wp-topbar-desc {
          color: #9ca3af;
        }
        :global(.dark) .wp-user-chip {
          background: #0f1627;
          border-color: #1f2937;
        }
        :global(.dark) .wp-user-name {
          color: #f3f4f6;
        }
        :global(.dark) .wp-user-phone {
          color: #94a3b8;
        }
        :global(.dark) .wp-alert-inline {
          background: rgba(245, 158, 11, 0.1);
          border-color: rgba(245, 158, 11, 0.35);
          color: #fbbf24;
        }
        :global(.dark) .wp-content {
          background: #0b111a;
        }
        :global(.dark) .wp-mobile-header {
          background: #0f1627;
          border-bottom-color: #1f2937;
        }
        :global(.dark) .wp-mobile-bal-num {
          color: #f3f4f6;
        }
        :global(.dark) .wp-mobile-section-title {
          background: #0f1627;
          border-bottom-color: #1f2937;
          color: #f3f4f6;
        }
        :global(.dark) .wp-mobile-alert {
          background: rgba(245, 158, 11, 0.1);
          border-color: rgba(245, 158, 11, 0.35);
          color: #fbbf24;
        }
        :global(.dark) .wp-label {
          color: #9ca3af;
        }
        :global(.dark) .wp-label-hint {
          color: #6b7280;
        }
        :global(.dark) .wp-select,
        :global(.dark) .wp-input {
          background: #0f1627;
          border-color: #1f2937;
          color: #e5e7eb;
        }
        :global(.dark) .wp-input:focus,
        :global(.dark) .wp-select:focus {
          border-color: rgba(120, 185, 181, 0.7);
          box-shadow: 0 0 0 3px rgba(120, 185, 181, 0.2);
        }
        :global(.dark) .wp-success {
          background: rgba(16, 185, 129, 0.12);
          border-color: rgba(16, 185, 129, 0.3);
          color: #34d399;
        }
        :global(.dark) .wp-summary-panel,
        :global(.dark) .wp-redeem-card,
        :global(.dark) .wp-autofill-item,
        :global(.dark) .wp-tx,
        :global(.dark) .wp-coupon-card {
          background: #0f1627;
          border-color: #1f2937;
        }
        :global(.dark) .wp-summary-title,
        :global(.dark) .wp-cc-name,
        :global(.dark) .wp-af-name,
        :global(.dark) .wp-tx-name {
          color: #f3f4f6;
        }
        :global(.dark) .wp-summary-row {
          border-bottom-color: rgba(255, 255, 255, 0.08);
        }
        :global(.dark) .wp-summary-row span,
        :global(.dark) .wp-cc-code,
        :global(.dark) .wp-cc-lkr,
        :global(.dark) .wp-cc-expiry,
        :global(.dark) .wp-af-code,
        :global(.dark) .wp-af-arrow,
        :global(.dark) .wp-tx-when,
        :global(.dark) .wp-tx-lkr {
          color: #94a3b8;
        }
        :global(.dark) .wp-cc-tokens,
        :global(.dark) .wp-af-val,
        :global(.dark) .wp-tx-tok {
          color: #e5e7eb;
        }
        :global(.dark) .wp-redeem-icon {
          background: rgba(245, 158, 11, 0.12);
          border-color: rgba(245, 158, 11, 0.35);
          color: #fbbf24;
        }
        :global(.dark) .wp-sub-label,
        :global(.dark) .wp-empty,
        :global(.dark) .wp-cc-status.used {
          color: #9ca3af;
        }
        :global(.dark) .wp-toast.success,
        :global(.dark) .wp-toast.error {
          background: #0f1627;
          border-color: #1f2937;
        }
        :global(.dark) .wp-bottom-nav {
          background: #0f1627;
          border-top-color: #1f2937;
        }
        :global(.dark) .wp-bottom-tab {
          color: #6b7280;
        }
        :global(.dark) .wp-bottom-tab.active {
          color: #c49040;
        }
        :global(.dark) .wp-bottom-tab-pip {
          background: #c49040;
        }

        /* ─────────────────────────────────────────────────
           RESPONSIVE — ≤ 768px  →  mobile layout
        ───────────────────────────────────────────────── */
        @media (max-width: 768px) {
          .wp-root {
            /* Stack: mobile-header / main / bottom-nav */
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr auto;
            grid-template-areas:
              "mheader"
              "main"
              "bottomnav";
            min-height: 100svh;
            border-radius: 0;
            border: none;
            box-shadow: none;
          }

          /* Hide desktop elements */
          .wp-sidebar {
            display: none;
          }
          .wp-topbar {
            display: none;
          }

          /* Show mobile elements */
          .wp-mobile-header {
            display: flex;
            grid-area: mheader;
          }
          .wp-mobile-section-title {
            display: flex;
          }
          .wp-bottom-nav {
            display: flex;
            grid-area: bottomnav;
            background: #fff;
            border-top: 1px solid #e8e6e1;
            padding: 6px 0 max(6px, env(safe-area-inset-bottom));
          }

          .wp-main {
            grid-area: main;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
          }

          .wp-content {
            padding: 16px;
          }

          /* Full-width action button on mobile */
          .wp-action-btn {
            width: 100%;
            justify-content: center;
            padding: 14px;
            font-size: 1rem;
            border-radius: 12px;
          }

          /* Summary panel becomes inline card on mobile */
          .wp-summary-panel {
            border-radius: 12px;
          }

          /* Redeem card stacks on mobile */
          .wp-redeem-card {
            flex-direction: column;
            gap: 14px;
            padding: 18px;
          }
          .wp-redeem-row {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .wp-redeem-btn {
            width: 100%;
            padding: 12px;
            font-size: 0.95rem;
            border-radius: 10px;
          }

          /* Autofill: hide code on tiny screens */
          .wp-af-code {
            display: none;
          }

          /* Toast above bottom nav */
          .wp-toast {
            bottom: calc(64px + env(safe-area-inset-bottom) + 8px);
          }
        }

        /* ─────────────────────────────────────────────────
           BOTTOM TAB BAR STYLES
        ───────────────────────────────────────────────── */
        .wp-bottom-tab {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 6px 4px;
          background: transparent;
          border: none;
          font-family: inherit;
          cursor: pointer;
          color: #9c9889;
          position: relative;
          transition: color 0.18s;
          -webkit-tap-highlight-color: transparent;
        }
        .wp-bottom-tab.active {
          color: #c49040;
        }
        .wp-bottom-tab-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 28px;
          border-radius: 10px;
          transition: background 0.18s;
        }
        .wp-bottom-tab.active .wp-bottom-tab-icon {
          background: rgba(196, 144, 64, 0.12);
        }
        .wp-bottom-tab-label {
          font-size: 0.65rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          line-height: 1;
        }
      `}</style>
    </div>
  );
}
