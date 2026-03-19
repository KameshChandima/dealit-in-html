"use client";

import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  Hand,
  Send,
  X,
  XCircle,
} from "lucide-react";
import { COUPON_PACKAGES, type CouponTone } from "@/data/couponPackages";

type WalletTab = "my" | "send" | "request" | "redeem" | "history";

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

type NotificationType = "INCOMING_TRANSFER" | "TOKEN_REQUEST" | "REQUEST_ACCEPTED" | "REQUEST_DECLINED";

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
  | { type: "SEND_TOKENS"; fromPhone: string; toPhone: string; amount: number; createdAt: string }
  | { type: "REQUEST_TOKENS"; fromPhone: string; toPhone: string; amount: number; message?: string; createdAt: string }
  | { type: "ACCEPT_INCOMING_TRANSFER"; userPhone: string; notificationId: string; createdAt: string }
  | { type: "DECLINE_INCOMING_TRANSFER"; userPhone: string; notificationId: string; createdAt: string }
  | { type: "ACCEPT_TOKEN_REQUEST"; userPhone: string; notificationId: string; createdAt: string }
  | { type: "DECLINE_TOKEN_REQUEST"; userPhone: string; notificationId: string; createdAt: string }
  | { type: "CREDIT_TOKENS"; userPhone: string; amount: number }
  | { type: "MARK_ALL_READ"; userPhone: string };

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
  { id: "t-1", label: "Coupon Purchase • Silver Plus", kind: "purchase", at: "2026-02-20T09:10:00.000Z", tokenChange: 0, lkrAmount: 2500 },
  { id: "t-2", label: "Coupon Redeemed • Gold Pro", kind: "redeem", at: "2026-02-17T08:45:00.000Z", tokenChange: 1800, lkrAmount: 5000 },
  { id: "t-3", label: "Auction Listing Fee", kind: "debit", at: "2026-02-22T14:05:00.000Z", tokenChange: -120 },
  { id: "t-4", label: "Bid Placement Fee", kind: "debit", at: "2026-02-23T10:34:00.000Z", tokenChange: -65 },
];

const INITIAL_USERS: User[] = [
  { phoneNumber: "+94771234567", name: "You (Asel)", tokenBalance: 1915, notifications: [] },
  { phoneNumber: "+94779876543", name: "Kasun P.", tokenBalance: 3200, notifications: [] },
  { phoneNumber: "+94712345678", name: "Nimal S.", tokenBalance: 800, notifications: [] },
  { phoneNumber: "+94756789012", name: "Dilani R.", tokenBalance: 5000, notifications: [] },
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

function timeAgo(value: string) {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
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
  const updateUser = (phone: string, updater: (user: User) => User) =>
    state.map((user) => (user.phoneNumber === phone ? updater(user) : user));

  switch (action.type) {
    case "SEND_TOKENS": {
      const { fromPhone, toPhone, amount, createdAt } = action;
      const notification: Notification = {
        id: makeId("n"),
        type: "INCOMING_TRANSFER",
        fromPhone,
        toPhone,
        amount,
        status: "PENDING",
        createdAt,
        read: false,
      };

      let nextState = updateUser(fromPhone, (user) => ({
        ...user,
        tokenBalance: user.tokenBalance - amount,
      }));
      nextState = nextState.map((user) =>
        user.phoneNumber === toPhone
          ? { ...user, notifications: [notification, ...user.notifications] }
          : user,
      );
      return nextState;
    }
    case "REQUEST_TOKENS": {
      const { fromPhone, toPhone, amount, message, createdAt } = action;
      const notification: Notification = {
        id: makeId("n"),
        type: "TOKEN_REQUEST",
        fromPhone,
        toPhone,
        amount,
        message,
        status: "PENDING",
        createdAt,
        read: false,
      };
      return updateUser(toPhone, (user) => ({
        ...user,
        notifications: [notification, ...user.notifications],
      }));
    }
    case "ACCEPT_INCOMING_TRANSFER": {
      const { userPhone, notificationId } = action;
      const current = state.find((user) => user.phoneNumber === userPhone);
      const targetNote = current?.notifications.find((note) => note.id === notificationId);
      if (!targetNote) return state;

      const nextState = updateUser(userPhone, (user) => ({
        ...user,
        tokenBalance: user.tokenBalance + targetNote.amount,
        notifications: user.notifications.map((note) =>
          note.id === notificationId ? { ...note, status: "ACCEPTED", read: true } : note,
        ),
      }));
      return nextState;
    }
    case "DECLINE_INCOMING_TRANSFER": {
      const { userPhone, notificationId } = action;
      const current = state.find((user) => user.phoneNumber === userPhone);
      const targetNote = current?.notifications.find((note) => note.id === notificationId);
      if (!targetNote) return state;

      let nextState = updateUser(userPhone, (user) => ({
        ...user,
        notifications: user.notifications.map((note) =>
          note.id === notificationId ? { ...note, status: "DECLINED", read: true } : note,
        ),
      }));
      nextState = nextState.map((user) =>
        user.phoneNumber === targetNote.fromPhone
          ? { ...user, tokenBalance: user.tokenBalance + targetNote.amount }
          : user,
      );
      return nextState;
    }
    case "ACCEPT_TOKEN_REQUEST": {
      const { userPhone, notificationId, createdAt } = action;
      const current = state.find((user) => user.phoneNumber === userPhone);
      const targetNote = current?.notifications.find((note) => note.id === notificationId);
      if (!targetNote) return state;

      const requesterPhone = targetNote.fromPhone;

      let nextState = updateUser(userPhone, (user) => ({
        ...user,
        tokenBalance: user.tokenBalance - targetNote.amount,
        notifications: user.notifications.map((note) =>
          note.id === notificationId ? { ...note, status: "ACCEPTED", read: true } : note,
        ),
      }));
      nextState = nextState.map((user) =>
        user.phoneNumber === requesterPhone
          ? {
              ...user,
              tokenBalance: user.tokenBalance + targetNote.amount,
              notifications: [
                {
                  id: makeId("n"),
                  type: "REQUEST_ACCEPTED",
                  fromPhone: userPhone,
                  toPhone: requesterPhone,
                  amount: targetNote.amount,
                  status: "ACCEPTED",
                  createdAt,
                  read: false,
                },
                ...user.notifications,
              ],
            }
          : user,
      );
      return nextState;
    }
    case "DECLINE_TOKEN_REQUEST": {
      const { userPhone, notificationId, createdAt } = action;
      const current = state.find((user) => user.phoneNumber === userPhone);
      const targetNote = current?.notifications.find((note) => note.id === notificationId);
      if (!targetNote) return state;

      const requesterPhone = targetNote.fromPhone;

      let nextState = updateUser(userPhone, (user) => ({
        ...user,
        notifications: user.notifications.map((note) =>
          note.id === notificationId ? { ...note, status: "DECLINED", read: true } : note,
        ),
      }));
      nextState = nextState.map((user) =>
        user.phoneNumber === requesterPhone
          ? {
              ...user,
              notifications: [
                {
                  id: makeId("n"),
                  type: "REQUEST_DECLINED",
                  fromPhone: userPhone,
                  toPhone: requesterPhone,
                  amount: targetNote.amount,
                  status: "DECLINED",
                  createdAt,
                  read: false,
                },
                ...user.notifications,
              ],
            }
          : user,
      );
      return nextState;
    }
    case "MARK_ALL_READ": {
      return updateUser(action.userPhone, (user) => ({
        ...user,
        notifications: user.notifications.map((note) => ({ ...note, read: true })),
      }));
    }
    case "CREDIT_TOKENS": {
      return updateUser(action.userPhone, (user) => ({
        ...user,
        tokenBalance: user.tokenBalance + action.amount,
      }));
    }
    default:
      return state;
  }
}

export default function WalletCouponPanel({
  onCloseAction,
}: {
  onCloseAction?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<WalletTab>("my");
  const [users, dispatch] = useReducer(usersReducer, INITIAL_USERS);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);
  const [redeemInput, setRedeemInput] = useState("");
  const [toast, setToast] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sendPhone, setSendPhone] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [requestPhone, setRequestPhone] = useState("");
  const [requestAmount, setRequestAmount] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);

  const currentUser = useMemo(
    () => users.find((user) => user.phoneNumber === CURRENT_USER_PHONE) ?? users[0],
    [users],
  );

  const [displayBalance, setDisplayBalance] = useState(currentUser.tokenBalance);
  const displayBalanceRef = useRef(displayBalance);

  useEffect(() => {
    displayBalanceRef.current = displayBalance;
  }, [displayBalance]);

  useEffect(() => {
    const startValue = displayBalanceRef.current;
    const endValue = currentUser.tokenBalance;
    if (startValue === endValue) return;

    const duration = 420;
    let startTime = 0;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const nextValue = Math.round(startValue + (endValue - startValue) * progress);
      setDisplayBalance(nextValue);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [currentUser.tokenBalance]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    dispatch({ type: "MARK_ALL_READ", userPhone: currentUser.phoneNumber });
  }, [drawerOpen, currentUser.phoneNumber]);

  useEffect(() => {
    if (!sendSuccess) return;
    const timer = setTimeout(() => setSendSuccess(false), 2400);
    return () => clearTimeout(timer);
  }, [sendSuccess]);

  useEffect(() => {
    if (!requestSuccess) return;
    const timer = setTimeout(() => setRequestSuccess(false), 2200);
    return () => clearTimeout(timer);
  }, [requestSuccess]);

  const sortedCoupons = useMemo(
    () => [...coupons].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [coupons],
  );

  const activeCoupons = sortedCoupons.filter((coupon) => coupon.status === "Active");
  const packageCount = COUPON_PACKAGES.length;

  const normalizedSendPhone = normalizePhone(sendPhone);
  const normalizedRequestPhone = normalizePhone(requestPhone);

  const resolvedSendUser = users.find((user) => user.phoneNumber === normalizedSendPhone);
  const resolvedRequestUser = users.find((user) => user.phoneNumber === normalizedRequestPhone);

  const sendAmountValue = Number(sendAmount);
  const requestAmountValue = Number(requestAmount);

  const sendBalanceAfter = Number.isFinite(sendAmountValue)
    ? currentUser.tokenBalance - sendAmountValue
    : currentUser.tokenBalance;

  const unreadCount = currentUser.notifications.filter((note) => !note.read).length;
  const notifications = [...currentUser.notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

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
    dispatch({ type: "CREDIT_TOKENS", userPhone: currentUser.phoneNumber, amount: target.tokens });
    addTx({ id: makeId("t"), label: `Coupon Redeemed • ${target.packageName}`, kind: "redeem", at: nowIso, tokenChange: target.tokens, lkrAmount: target.lkr });
    setRedeemInput("");
    setToast({ kind: "success", message: `Redeemed: +${target.tokens} tokens` });
  }

  function handleSendTokens() {
    setSendError(null);
    if (!normalizedSendPhone) {
      setSendError("Enter a recipient phone number.");
      return;
    }
    if (normalizedSendPhone === currentUser.phoneNumber) {
      setSendError("You cannot send tokens to yourself.");
      return;
    }
    if (!resolvedSendUser) {
      setSendError("Recipient not found.");
      return;
    }
    if (!Number.isFinite(sendAmountValue) || sendAmountValue <= 0) {
      setSendError("Enter a valid token amount.");
      return;
    }
    if (sendAmountValue > currentUser.tokenBalance) {
      setSendError("Amount exceeds your current balance.");
      return;
    }

    const nowIso = new Date().toISOString();
    dispatch({
      type: "SEND_TOKENS",
      fromPhone: currentUser.phoneNumber,
      toPhone: resolvedSendUser.phoneNumber,
      amount: sendAmountValue,
      createdAt: nowIso,
    });
    addTx({ id: makeId("t"), label: `Transfer sent to ${resolvedSendUser.name}`, kind: "transfer", at: nowIso, tokenChange: -sendAmountValue });
    setSendSuccess(true);
    setSendPhone("");
    setSendAmount("");
  }

  function handleRequestTokens() {
    setRequestError(null);
    if (!normalizedRequestPhone) {
      setRequestError("Enter a target phone number.");
      return;
    }
    if (normalizedRequestPhone === currentUser.phoneNumber) {
      setRequestError("You cannot request from yourself.");
      return;
    }
    if (!resolvedRequestUser) {
      setRequestError("User not found.");
      return;
    }
    if (!Number.isFinite(requestAmountValue) || requestAmountValue <= 0) {
      setRequestError("Enter a valid token amount.");
      return;
    }

    const nowIso = new Date().toISOString();
    dispatch({
      type: "REQUEST_TOKENS",
      fromPhone: currentUser.phoneNumber,
      toPhone: resolvedRequestUser.phoneNumber,
      amount: requestAmountValue,
      message: requestMessage.trim() || undefined,
      createdAt: nowIso,
    });
    addTx({ id: makeId("t"), label: `Token request sent to ${resolvedRequestUser.name}`, kind: "transfer", at: nowIso, tokenChange: 0 });
    setRequestSuccess(true);
    setRequestPhone("");
    setRequestAmount("");
    setRequestMessage("");
  }

  function acceptIncomingTransfer(note: Notification) {
    const nowIso = new Date().toISOString();
    dispatch({ type: "ACCEPT_INCOMING_TRANSFER", userPhone: currentUser.phoneNumber, notificationId: note.id, createdAt: nowIso });
    addTx({ id: makeId("t"), label: `Transfer received from ${resolveName(note.fromPhone, users)}`, kind: "credit", at: nowIso, tokenChange: note.amount });
  }

  function declineIncomingTransfer(note: Notification) {
    const nowIso = new Date().toISOString();
    dispatch({ type: "DECLINE_INCOMING_TRANSFER", userPhone: currentUser.phoneNumber, notificationId: note.id, createdAt: nowIso });
    addTx({ id: makeId("t"), label: `Transfer declined • refund to ${resolveName(note.fromPhone, users)}`, kind: "transfer", at: nowIso, tokenChange: 0 });
  }

  function acceptTokenRequest(note: Notification) {
    if (note.amount > currentUser.tokenBalance) {
      setToast({ kind: "error", message: "Not enough balance to approve this request." });
      return;
    }
    const nowIso = new Date().toISOString();
    dispatch({ type: "ACCEPT_TOKEN_REQUEST", userPhone: currentUser.phoneNumber, notificationId: note.id, createdAt: nowIso });
    addTx({ id: makeId("t"), label: `Request paid to ${resolveName(note.fromPhone, users)}`, kind: "debit", at: nowIso, tokenChange: -note.amount });
  }

  function declineTokenRequest(note: Notification) {
    const nowIso = new Date().toISOString();
    dispatch({ type: "DECLINE_TOKEN_REQUEST", userPhone: currentUser.phoneNumber, notificationId: note.id, createdAt: nowIso });
  }

  function resolveName(phone: string, list: User[]) {
    return list.find((u) => u.phoneNumber === phone)?.name ?? phone;
  }

  const themeVars = (isDark
    ? {
        "--bg": "#0d1117",
        "--surface": "#161b22",
        "--surface-soft": "#21262d",
        "--text": "#e6edf3",
        "--muted": "#7d8590",
        "--line": "#21262d",
        "--action": "#3fb950",
        "--action-strong": "#238636",
        "--action-glow": "rgba(63, 185, 80, 0.2)",
        "--action-glow-strong": "rgba(63, 185, 80, 0.6)",
        "--danger": "#e5534b",
        "--panel-bg": "#161b22",
        "--card-bg": "linear-gradient(135deg, #0b1b2d 0%, #0b1f1a 100%)",
        "--cta-bg": "#0b1b1a",
        "--cta-border": "#134e4a",
        "--cta-text": "#9fe7dc",
        "--cta-gradient": "linear-gradient(135deg, #0b1b1a 0%, #0d1f1c 100%)",
        "--tab-active-bg": "#0f2f2b",
        "--tab-active-border": "#1c5f58",
        "--tab-active-text": "#74f0e1",
        "--ticket-bg": "#161b22",
        "--ticket-thumb-bg": "linear-gradient(145deg, #1f2a3a, #121826)",
        "--ticket-thumb-inner-bg": "linear-gradient(145deg, #1a2535, #0f172a)",
        "--ticket-thumb-border": "#1f2a3a",
        "--ticket-sep": "#223044",
        "--ticket-value-bg": "#0b1220",
        "--ticket-lkr": "#cbd5f5",
        "--row-bg": "#161b22",
        "--input-bg": "#161b22",
        "--drawer-bg": "#0b1220",
        "--drawer-border": "#21262d",
        "--drawer-text": "#e6edf3",
        "--drawer-muted": "#9aa4b2",
        "--drawer-card": "#111827",
        "--drawer-card-border": "#1f2937",
        "--drawer-accent": "#3fb950",
        "--drawer-accept-bg": "#0f2f1e",
        "--drawer-accept-border": "#238636",
        "--drawer-decline-bg": "#2a0f12",
        "--drawer-decline-border": "#7f1d1d",
      }
    : {
        "--bg": "#ffffff",
        "--surface": "#f6f8fa",
        "--surface-soft": "#eef2f7",
        "--text": "#1c2128",
        "--muted": "#57606a",
        "--line": "#d0d7de",
        "--action": "#1a7f37",
        "--action-strong": "#1a7f37",
        "--action-glow": "rgba(26, 127, 55, 0.2)",
        "--action-glow-strong": "rgba(26, 127, 55, 0.6)",
        "--danger": "#b91c1c",
        "--panel-bg": "#ffffff",
        "--card-bg": "#f6f8fa",
        "--cta-bg": "#f8fffd",
        "--cta-border": "#d5ebe7",
        "--cta-text": "#0f4f4a",
        "--cta-gradient": "linear-gradient(135deg, #eafbee 0%, #eaf5fb 100%)",
        "--tab-active-bg": "#e7fbf8",
        "--tab-active-border": "#b5efe7",
        "--tab-active-text": "#08766a",
        "--ticket-bg": "#ffffff",
        "--ticket-thumb-bg": "linear-gradient(145deg, #dbe6f2, #f5f7fb)",
        "--ticket-thumb-inner-bg": "linear-gradient(145deg, #e9f1fb, #f8fbff)",
        "--ticket-thumb-border": "#dce5f0",
        "--ticket-sep": "#d5dde9",
        "--ticket-value-bg": "#f9fbfd",
        "--ticket-lkr": "#334155",
        "--row-bg": "#f6f8fa",
        "--input-bg": "#ffffff",
        "--drawer-bg": "#ffffff",
        "--drawer-border": "#d0d7de",
        "--drawer-text": "#1c2128",
        "--drawer-muted": "#57606a",
        "--drawer-card": "#f6f8fa",
        "--drawer-card-border": "#d0d7de",
        "--drawer-accent": "#1a7f37",
        "--drawer-accept-bg": "#e6f4ea",
        "--drawer-accept-border": "#1a7f37",
        "--drawer-decline-bg": "#fee2e2",
        "--drawer-decline-border": "#b91c1c",
      }) as CSSProperties;

  return (
    <div className={drawerOpen ? "wallet-shell drawer-open" : "wallet-shell"} style={themeVars}>
      {drawerOpen && (
        <aside className="wallet-drawer open">
          <div className="wallet-drawer-inner">
          <div className="wallet-drawer-head">
            <div>
              <p className="wallet-drawer-title">Notifications</p>
              <p className="wallet-drawer-sub">Latest transfer activity</p>
            </div>
            <button className="wallet-drawer-close" type="button" onClick={() => setDrawerOpen(false)} aria-label="Close notifications">
              <X size={18} />
            </button>
            <span className="wallet-drawer-chev">▶</span>
          </div>

          <div className="wallet-drawer-body">
            {notifications.length === 0 && <p className="wallet-subtle">No notifications yet.</p>}
            {notifications.map((note, index) => {
              const isIncoming = note.type === "INCOMING_TRANSFER";
              const isRequest = note.type === "TOKEN_REQUEST";
              const isAccepted = note.type === "REQUEST_ACCEPTED";
              const isDeclined = note.type === "REQUEST_DECLINED";
              const name = resolveName(note.fromPhone, users);
              return (
                <article
                  key={note.id}
                  className={`wallet-note-card ${note.status.toLowerCase()}`}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="wallet-note-icon">
                    {isIncoming && <ArrowDownLeft size={18} />}
                    {isRequest && <Hand size={18} />}
                    {isAccepted && <CheckCircle2 size={18} />}
                    {isDeclined && <XCircle size={18} />}
                  </div>
                  <div className="wallet-note-body">
                    <div className="wallet-note-top">
                      <p className="wallet-note-title">
                        {isIncoming && `${name} sent you tokens`}
                        {isRequest && `${name} is requesting tokens`}
                        {isAccepted && `Request accepted by ${name}`}
                        {isDeclined && `Request declined by ${name}`}
                      </p>
                      <span className={`wallet-note-status ${note.status.toLowerCase()}`}>{note.status}</span>
                    </div>
                    <p className="wallet-note-meta">
                      {note.amount.toLocaleString("en-US")} TOKENS • {note.fromPhone}
                    </p>
                    {note.message && <p className="wallet-note-message">“{note.message}”</p>}
                    <p className="wallet-note-time">{timeAgo(note.createdAt)}</p>

                    {isIncoming && note.status === "PENDING" && (
                      <div className="wallet-note-actions">
                        <button type="button" className="wallet-note-accept" onClick={() => acceptIncomingTransfer(note)}>
                          Add to Balance ✓
                        </button>
                        <button type="button" className="wallet-note-decline" onClick={() => declineIncomingTransfer(note)}>
                          Decline ✗
                        </button>
                      </div>
                    )}

                    {isRequest && note.status === "PENDING" && (
                      <div className="wallet-note-actions">
                        <button type="button" className="wallet-note-accept" onClick={() => acceptTokenRequest(note)}>
                          Send Tokens ✓
                        </button>
                        <button type="button" className="wallet-note-decline" onClick={() => declineTokenRequest(note)}>
                          Decline ✗
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          </div>
        </aside>
      )}

      <div className="wallet-modal">
        <button
          type="button"
          className="wallet-bell"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-label="Toggle notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && <span className="wallet-bell-badge">{unreadCount}</span>}
        </button>

        <div className="wallet-panel-root">
          <div className="wallet-panel-header">
            <p className="wallet-kicker">WALLET</p>
            <p className="wallet-sub">Token transfers, requests, and coupons in one place</p>
          </div>

          <section className="wallet-balance-card">
            <div>
              <p className="wallet-label">TOKEN BALANCE</p>
              <p className="wallet-mono wallet-balance-value">{displayBalance.toLocaleString("en-US")} TOKENS</p>
            </div>
            <div>
              <p className="wallet-label">LKR EQUIVALENT</p>
              <p className="wallet-mono wallet-metric-value">{formatLkr(tokenToLkr(currentUser.tokenBalance))}</p>
            </div>
            <div>
              <p className="wallet-label">ACTIVE COUPONS</p>
              <p className="wallet-mono wallet-metric-value">{activeCoupons.length}</p>
            </div>
          </section>

          <section className="wallet-tabs-wrap">
            <div className="wallet-tabs" role="tablist" aria-label="Wallet tabs">
              <button className={activeTab === "my" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("my")} type="button">My Coupons</button>
              <button className={activeTab === "send" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("send")} type="button">Send</button>
              <button className={activeTab === "request" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("request")} type="button">Request</button>
              <button className={activeTab === "redeem" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("redeem")} type="button">Redeem</button>
              <button className={activeTab === "history" ? "wallet-tab active" : "wallet-tab"} onClick={() => setActiveTab("history")} type="button">History</button>
            </div>

            <div className="wallet-landing-cta">
              <p>Need more tokens? Browse all {packageCount} coupon packages on landing page.</p>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    onCloseAction?.();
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

            {activeTab === "send" && (
              <div className="wallet-panel">
                <p className="wallet-section-head">SEND TOKENS</p>
                <div className="wallet-form-grid">
                  <label className="wallet-input-group">
                    <span>Recipient Phone</span>
                    <div className="wallet-phone-row">
                      <select className="wallet-country-select" defaultValue={"+94"} aria-label="Country code">
                        <option value="+94">+94</option>
                      </select>
                      <input
                        value={sendPhone}
                        onChange={(e) => setSendPhone(e.target.value)}
                        placeholder="771234567"
                        className="wallet-input"
                      />
                    </div>
                    {sendPhone && (
                      <span className={resolvedSendUser ? "wallet-resolve ok" : "wallet-resolve bad"}>
                        {resolvedSendUser ? `Recipient: ${resolvedSendUser.name}` : "User not found"}
                      </span>
                    )}
                  </label>

                  <label className="wallet-input-group">
                    <span>Token Amount</span>
                    <input
                      value={sendAmount}
                      onChange={(e) => setSendAmount(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="0"
                      className="wallet-input"
                      inputMode="numeric"
                    />
                    <span className="wallet-hint">Max {currentUser.tokenBalance.toLocaleString("en-US")} tokens</span>
                  </label>
                </div>

                {sendError && <p className="wallet-error">{sendError}</p>}

                <div className="wallet-preview">
                  <div>
                    <p className="wallet-preview-title">Transfer Preview</p>
                    <p className="wallet-preview-meta">Recipient: {resolvedSendUser ? resolvedSendUser.name : "—"}</p>
                    <p className="wallet-preview-meta">Amount: {sendAmountValue > 0 ? `${sendAmountValue.toLocaleString("en-US")} tokens` : "—"}</p>
                  </div>
                  <div className="wallet-preview-balance">
                    <p className="wallet-preview-label">Balance After</p>
                    <p className="wallet-mono wallet-preview-value">{Number.isFinite(sendBalanceAfter) ? sendBalanceAfter.toLocaleString("en-US") : currentUser.tokenBalance.toLocaleString("en-US")} TOKENS</p>
                  </div>
                </div>

                <button className="wallet-primary" type="button" onClick={handleSendTokens}>
                  <Send size={16} />
                  Send Tokens
                </button>

                {sendSuccess && (
                  <div className="wallet-success">
                    <div className="wallet-check">
                      <CheckCircle2 size={28} />
                    </div>
                    <p>Transfer queued. Recipient will see it in their notifications.</p>
                    <div className="wallet-confetti">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <span key={i} style={{ animationDelay: `${i * 90}ms` }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "request" && (
              <div className="wallet-panel">
                <p className="wallet-section-head">REQUEST TOKENS</p>
                <div className="wallet-form-grid">
                  <label className="wallet-input-group">
                    <span>Request From</span>
                    <div className="wallet-phone-row">
                      <select className="wallet-country-select" defaultValue={"+94"} aria-label="Country code">
                        <option value="+94">+94</option>
                      </select>
                      <input
                        value={requestPhone}
                        onChange={(e) => setRequestPhone(e.target.value)}
                        placeholder="771234567"
                        className="wallet-input"
                      />
                    </div>
                    {requestPhone && (
                      <span className={resolvedRequestUser ? "wallet-resolve ok" : "wallet-resolve bad"}>
                        {resolvedRequestUser ? `Requesting from: ${resolvedRequestUser.name}` : "User not found"}
                      </span>
                    )}
                  </label>

                  <label className="wallet-input-group">
                    <span>Token Amount</span>
                    <input
                      value={requestAmount}
                      onChange={(e) => setRequestAmount(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="0"
                      className="wallet-input"
                      inputMode="numeric"
                    />
                  </label>

                  <label className="wallet-input-group full">
                    <span>Message (optional)</span>
                    <input
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="for the project"
                      className="wallet-input"
                    />
                  </label>
                </div>

                {requestError && <p className="wallet-error">{requestError}</p>}

                <div className="wallet-preview">
                  <div>
                    <p className="wallet-preview-title">Request Preview</p>
                    <p className="wallet-preview-meta">From: {resolvedRequestUser ? resolvedRequestUser.name : "—"}</p>
                    <p className="wallet-preview-meta">Amount: {requestAmountValue > 0 ? `${requestAmountValue.toLocaleString("en-US")} tokens` : "—"}</p>
                  </div>
                  <div className="wallet-preview-balance">
                    <p className="wallet-preview-label">Message</p>
                    <p className="wallet-preview-meta">{requestMessage.trim() || "—"}</p>
                  </div>
                </div>

                <button className="wallet-primary" type="button" onClick={handleRequestTokens}>
                  <ArrowRight size={16} />
                  Request Tokens
                </button>

                {requestSuccess && (
                  <div className="wallet-success">
                    <div className="wallet-check">
                      <CheckCircle2 size={28} />
                    </div>
                    <p>Request sent. We will notify you once they respond.</p>
                  </div>
                )}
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
                  const tokenColor = tx.tokenChange > 0 ? "var(--action)" : tx.tokenChange < 0 ? "var(--danger)" : "var(--muted)";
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
            @import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap");

            .wallet-shell {
              position: relative;
              padding-left: 0;
              transition: padding-left 300ms ease;
            }
            .wallet-shell.drawer-open {
              padding-left: 318px;
            }

            .wallet-drawer {
              position: absolute;
              top: 0;
              left: 0;
              z-index: 2;
              pointer-events: none;
              opacity: 0;
              transition: opacity 200ms ease;
            }
            .wallet-drawer.open {
              pointer-events: auto;
              opacity: 1;
            }
            .wallet-drawer-inner {
              width: 300px;
              transform: translateX(-100%);
              opacity: 0;
              transition: transform 300ms ease, opacity 300ms ease;
              border: 1px solid var(--drawer-border);
              background: var(--drawer-bg);
              color: var(--drawer-text);
              border-radius: 18px;
              padding: 18px;
              position: relative;
            }
            .wallet-drawer.open .wallet-drawer-inner {
              transform: translateX(0);
              opacity: 1;
            }
            .wallet-drawer-head {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 10px;
              position: relative;
            }
            .wallet-drawer-title {
              margin: 0;
              font-size: 1rem;
              font-weight: 700;
            }
            .wallet-drawer-sub {
              margin: 4px 0 0;
              font-size: 0.78rem;
              color: var(--drawer-muted);
            }
            .wallet-drawer-close {
              border: 1px solid var(--drawer-border);
              background: var(--drawer-card);
              color: var(--drawer-text);
              border-radius: 10px;
              width: 32px;
              height: 32px;
              display: grid;
              place-items: center;
              cursor: pointer;
            }
            .wallet-drawer-chev {
              position: absolute;
              right: -14px;
              top: 8px;
              font-size: 1.1rem;
              color: var(--drawer-accent);
            }
            .wallet-drawer-body {
              margin-top: 16px;
              display: grid;
              gap: 12px;
            }

            .wallet-note-card {
              display: grid;
              grid-template-columns: 36px 1fr;
              gap: 10px;
              padding: 12px;
              border-radius: 14px;
              background: var(--drawer-card);
              border: 1px solid var(--drawer-card-border);
              animation: fadeUp 400ms ease both;
            }
            .wallet-note-card.accepted {
              border-color: rgba(63, 185, 80, 0.4);
            }
            .wallet-note-card.declined {
              border-color: rgba(229, 83, 75, 0.4);
            }
            .wallet-note-icon {
              width: 32px;
              height: 32px;
              display: grid;
              place-items: center;
              border-radius: 10px;
              background: rgba(31, 41, 55, 0.4);
              color: var(--drawer-accent);
            }
            .wallet-note-title {
              margin: 0;
              font-size: 0.85rem;
              font-weight: 600;
            }
            .wallet-note-meta {
              margin: 4px 0 0;
              font-size: 0.72rem;
              color: var(--drawer-muted);
            }
            .wallet-note-message {
              margin: 6px 0 0;
              font-size: 0.76rem;
              color: var(--drawer-text);
            }
            .wallet-note-time {
              margin: 6px 0 0;
              font-size: 0.7rem;
              color: var(--drawer-muted);
            }
            .wallet-note-top {
              display: flex;
              align-items: flex-start;
              justify-content: space-between;
              gap: 8px;
            }
            .wallet-note-status {
              font-size: 0.62rem;
              font-weight: 700;
              padding: 3px 6px;
              border-radius: 999px;
              background: rgba(15, 23, 42, 0.2);
              color: var(--drawer-muted);
            }
            .wallet-note-status.accepted {
              background: rgba(63, 185, 80, 0.12);
              color: var(--drawer-accent);
            }
            .wallet-note-status.declined {
              background: rgba(229, 83, 75, 0.15);
              color: var(--danger);
            }
            .wallet-note-actions {
              margin-top: 10px;
              display: flex;
              gap: 8px;
            }
            .wallet-note-accept,
            .wallet-note-decline {
              border-radius: 10px;
              padding: 6px 10px;
              font-size: 0.72rem;
              font-weight: 600;
              cursor: pointer;
            }
            .wallet-note-accept {
              border: 1px solid var(--drawer-accept-border);
              background: var(--drawer-accept-bg);
              color: var(--drawer-accent);
            }
            .wallet-note-decline {
              border: 1px solid var(--drawer-decline-border);
              background: var(--drawer-decline-bg);
              color: var(--danger);
            }

            .wallet-modal {
              position: relative;
              z-index: 1;
            }
            .wallet-bell {
              position: absolute;
              top: -12px;
              left: -12px;
              border: 1px solid var(--line);
              background: var(--surface-soft);
              width: 40px;
              height: 40px;
              border-radius: 12px;
              display: grid;
              place-items: center;
              cursor: pointer;
              color: var(--text);
            }
            .wallet-bell-badge {
              position: absolute;
              top: -6px;
              right: -6px;
              width: 18px;
              height: 18px;
              border-radius: 50%;
              background: var(--danger);
              color: #fff;
              font-size: 0.65rem;
              display: grid;
              place-items: center;
              font-weight: 700;
            }

            .wallet-panel-root {
              border: 1px solid var(--line);
              border-radius: 20px;
              background: var(--bg);
              color: var(--text);
              padding: 24px;
              font-family: "Space Grotesk", sans-serif;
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
            .wallet-balance-value { margin: 8px 0 0; font-size: 1.35rem; font-weight: 800; color: var(--action); }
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
              flex-wrap: wrap;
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
              background: var(--cta-gradient);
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

            .wallet-form-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
              margin-bottom: 16px;
            }
            .wallet-input-group {
              display: grid;
              gap: 6px;
              font-size: 0.82rem;
              color: var(--muted);
            }
            .wallet-input-group span { font-weight: 600; }
            .wallet-input-group.full {
              grid-column: 1 / -1;
            }
            .wallet-input {
              width: 100%;
              border: 1px solid var(--line);
              background: var(--input-bg);
              color: var(--text);
              border-radius: 12px;
              padding: 11px 12px;
              outline: none;
              font-size: 0.88rem;
            }
            .wallet-phone-row {
              display: grid;
              grid-template-columns: 80px 1fr;
              gap: 8px;
            }
            .wallet-country-select {
              border: 1px solid var(--line);
              background: var(--input-bg);
              color: var(--text);
              border-radius: 12px;
              padding: 10px;
              font-weight: 600;
            }
            .wallet-resolve {
              font-size: 0.72rem;
            }
            .wallet-resolve.ok {
              color: #3fb950;
            }
            .wallet-resolve.bad {
              color: #e5534b;
            }
            .wallet-hint {
              font-size: 0.7rem;
              color: var(--muted);
            }
            .wallet-error {
              margin: 0 0 12px;
              font-size: 0.8rem;
              color: #e5534b;
              font-weight: 600;
            }

            .wallet-preview {
              border: 1px solid var(--line);
              border-radius: 14px;
              background: var(--surface-soft);
              padding: 14px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin-bottom: 14px;
              gap: 10px;
            }
            .wallet-preview-title {
              margin: 0 0 6px;
              font-size: 0.85rem;
              font-weight: 700;
              color: var(--text);
            }
            .wallet-preview-meta {
              margin: 0;
              font-size: 0.78rem;
              color: var(--muted);
            }
            .wallet-preview-balance {
              text-align: right;
            }
            .wallet-preview-label {
              margin: 0 0 4px;
              font-size: 0.72rem;
              color: var(--muted);
            }
            .wallet-preview-value {
              margin: 0;
              font-size: 1rem;
              font-weight: 800;
              color: var(--action);
            }

            .wallet-primary {
              border: 1px solid var(--action-strong);
              background: linear-gradient(135deg, var(--action-strong), var(--action));
              color: #fff;
              padding: 10px 16px;
              border-radius: 12px;
              font-weight: 700;
              display: inline-flex;
              align-items: center;
              gap: 8px;
              cursor: pointer;
            }

            .wallet-success {
              margin-top: 14px;
              border: 1px solid rgba(63, 185, 80, 0.4);
              background: rgba(63, 185, 80, 0.08);
              color: #3fb950;
              padding: 12px;
              border-radius: 14px;
              display: grid;
              gap: 8px;
              position: relative;
              overflow: hidden;
            }
            .wallet-check {
              width: 36px;
              height: 36px;
              border-radius: 50%;
              background: rgba(63, 185, 80, 0.15);
              display: grid;
              place-items: center;
            }
            .wallet-confetti {
              position: absolute;
              inset: 0;
              pointer-events: none;
            }
            .wallet-confetti span {
              position: absolute;
              width: 6px;
              height: 6px;
              background: #3fb950;
              opacity: 0;
              animation: confetti 900ms ease forwards;
            }
            .wallet-confetti span:nth-child(odd) { background: #7ee787; }
            .wallet-confetti span:nth-child(1) { top: 20%; left: 15%; }
            .wallet-confetti span:nth-child(2) { top: 30%; left: 45%; }
            .wallet-confetti span:nth-child(3) { top: 60%; left: 25%; }
            .wallet-confetti span:nth-child(4) { top: 50%; left: 60%; }
            .wallet-confetti span:nth-child(5) { top: 15%; left: 70%; }
            .wallet-confetti span:nth-child(6) { top: 65%; left: 80%; }
            .wallet-confetti span:nth-child(7) { top: 40%; left: 20%; }
            .wallet-confetti span:nth-child(8) { top: 70%; left: 40%; }
            .wallet-confetti span:nth-child(9) { top: 25%; left: 85%; }
            .wallet-confetti span:nth-child(10) { top: 55%; left: 10%; }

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
              border-color: var(--action);
              box-shadow: 0 0 0 3px var(--action-glow), 0 4px 6px rgba(0, 0, 0, 0.05);
              position: relative;
            }
            .wallet-coupon-ticket.is-active::after {
              content: "";
              position: absolute;
              top: 10px;
              right: 10px;
              width: 8px;
              height: 8px;
              background: var(--action);
              border-radius: 50%;
              box-shadow: 0 0 6px var(--action-glow-strong);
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
            .tone-silver .wallet-ticket-thumb::before { background: linear-gradient(145deg, #d1fae5, #a7f3d0); }
            .tone-gold .wallet-ticket-thumb::before { background: linear-gradient(145deg, #fed7aa, #fdba74); }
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

            @keyframes fadeUp {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes confetti {
              0% { transform: scale(0.4) translateY(10px); opacity: 0; }
              30% { opacity: 1; }
              100% { transform: scale(1) translateY(-6px); opacity: 0; }
            }

            @media (max-width: 1100px) {
              .wallet-balance-card { grid-template-columns: 1fr; }
              .wallet-coupon-ticket { grid-template-columns: 80px minmax(0, 1fr) 150px; }
            }
            @media (max-width: 900px) {
              .wallet-shell { padding-left: 0; }
              .wallet-shell.drawer-open { padding-left: 0; }
              .wallet-drawer {
                position: relative;
                opacity: 1;
                pointer-events: auto;
                margin-bottom: 16px;
              }
              .wallet-drawer-inner {
                width: 100%;
                transform: translateX(0);
                opacity: 1;
              }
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
              .wallet-form-grid { grid-template-columns: 1fr; }
              .wallet-preview { flex-direction: column; align-items: flex-start; }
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
      </div>
    </div>
  );
}
