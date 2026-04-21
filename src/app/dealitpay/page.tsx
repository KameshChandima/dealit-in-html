"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DM_Sans } from "next/font/google";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

type Brand = "mastercard" | "visa" | "amex" | "unknown";

const DEFAULT_NAME = "Jonathan Michael";
const DEFAULT_EXPIRY = "09/22";

function detectBrand(number: string): Brand {
  if (!number) return "unknown";
  if (/^4/.test(number)) return "visa";
  if (/^(34|37)/.test(number)) return "amex";
  if (/^(5[1-5])/.test(number)) return "mastercard";
  if (/^(222[1-9]|22[3-9]\\d|2[3-6]\\d{2}|27[01]\\d|2720)/.test(number)) {
    return "mastercard";
  }
  return "unknown";
}

export default function DealitPayPage() {
  const [cardholder, setCardholder] = useState("");
  const [segments, setSegments] = useState<string[]>(["", "", "", ""]);
  const [expMonth, setExpMonth] = useState("");
  const [expYear, setExpYear] = useState("");
  const [cvv, setCvv] = useState("");
  const [showCvv, setShowCvv] = useState(false);
  const [remaining, setRemaining] = useState(119);
  const [payState, setPayState] = useState<"idle" | "loading" | "success">("idle");

  const segmentRefs = useRef<Array<HTMLInputElement | null>>([]);

  const allDigits = useMemo(() => segments.join(""), [segments]);
  const brand = useMemo(() => detectBrand(allDigits), [allDigits]);
  const isCardValid = allDigits.length === 16;

  const previewNumber = useMemo(() => {
    return segments.map((seg) => seg.padEnd(4, "•")).join(" ");
  }, [segments]);

  const previewName = cardholder.trim() || DEFAULT_NAME;
  const previewExpiry = `${expMonth || "MM"}/${expYear || "YY"}`;

  useEffect(() => {
    if (remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [remaining]);

  useEffect(() => {
    if (payState !== "loading") return;
    const id = window.setTimeout(() => {
      setPayState("success");
    }, 1600);
    return () => window.clearTimeout(id);
  }, [payState]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  const handleSegmentChange = (idx: number, value: string) => {
    const sanitized = value.replace(/\D/g, "").slice(0, 4);
    setSegments((prev) => {
      const next = [...prev];
      next[idx] = sanitized;
      return next;
    });
    if (sanitized.length === 4) {
      segmentRefs.current[idx + 1]?.focus();
    }
  };

  const handleSegmentKeyDown = (idx: number, key: string, currentValue: string) => {
    if (key === "Backspace" && currentValue.length === 0) {
      segmentRefs.current[idx - 1]?.focus();
    }
  };

  const handleExpiryChange = (value: string, type: "month" | "year") => {
    const sanitized = value.replace(/\D/g, "").slice(0, 2);
    if (type === "month") setExpMonth(sanitized);
    if (type === "year") setExpYear(sanitized);
  };

  const handlePay = () => {
    if (payState !== "idle") return;
    setPayState("loading");
  };

  return (
    <div
      className={`${dmSans.className} min-h-screen bg-[radial-gradient(1200px_800px_at_15%_10%,#f7f9ff_0%,#eef2f7_50%,#e6ecf5_100%)] px-4 py-8 text-slate-900 flex items-center justify-center`}
    >
      <div
        className="relative w-full max-w-[1100px] rounded-[24px] bg-white p-7 shadow-[0_30px_80px_rgba(15,23,42,0.14)]"
        role="dialog"
        aria-modal="true"
        aria-label="DealitPay Checkout"
      >
        <button
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-slate-50 text-lg text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-blue-600"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="grid gap-7 lg:grid-cols-[1.2fr_0.9fr]">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-lg font-bold">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shadow-[0_10px_20px_rgba(37,99,235,0.25)]">
                  D
                </div>
                DealitPay
              </div>
              <div className="inline-flex gap-1.5 rounded-[10px] bg-slate-900 px-2.5 py-2 text-slate-50">
                <span className="grid h-7 w-6 place-items-center rounded-md bg-slate-800 text-[0.9rem] font-bold">
                  {mm[0]}
                </span>
                <span className="grid h-7 w-6 place-items-center rounded-md bg-slate-800 text-[0.9rem] font-bold">
                  {mm[1]}
                </span>
                <span className="px-0.5">:</span>
                <span className="grid h-7 w-6 place-items-center rounded-md bg-slate-800 text-[0.9rem] font-bold">
                  {ss[0]}
                </span>
                <span className="grid h-7 w-6 place-items-center rounded-md bg-slate-800 text-[0.9rem] font-bold">
                  {ss[1]}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 text-sm font-semibold text-slate-800">
                Cardholder Name
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]">
                <input
                  className="w-full bg-transparent text-base text-slate-900 outline-none"
                  value={cardholder}
                  onChange={(e) => setCardholder(e.target.value)}
                  placeholder={DEFAULT_NAME}
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 text-sm font-semibold text-slate-800">
                Card Number
              </div>
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]">
                <div className="flex items-center" data-brand={brand} aria-hidden="true">
                  <div className={`${brand === "mastercard" ? "inline-flex" : "hidden"} items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1 text-[0.9rem] font-bold`}
                  >
                    <span className="inline-block h-5 w-5 rounded-full bg-orange-500" />
                    <span className="-ml-2 inline-block h-5 w-5 rounded-full bg-red-500" />
                  </div>
                  <div className={`${brand === "visa" ? "inline-flex" : "hidden"} items-center rounded-lg bg-slate-800/30 px-2 py-1 text-[0.9rem] font-bold text-slate-200`}
                  >
                    VISA
                  </div>
                  <div className={`${brand === "amex" ? "inline-flex" : "hidden"} items-center rounded-lg bg-sky-700/30 px-2 py-1 text-[0.9rem] font-bold text-slate-200`}
                  >
                    AMEX
                  </div>
                  <div className={`${brand === "unknown" ? "inline-flex" : "hidden"} items-center rounded-lg bg-slate-500/20 px-2 py-1 text-[0.9rem] font-bold text-slate-200`}
                  >
                    CARD
                  </div>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
                  {segments.map((seg, idx) => (
                    <input
                      key={`seg-${idx}`}
                      ref={(el) => {
                        segmentRefs.current[idx] = el;
                      }}
                      className="w-full rounded-lg bg-transparent text-center text-base font-semibold tracking-[0.12em] text-slate-900 outline-none"
                      inputMode="numeric"
                      maxLength={4}
                      value={seg}
                      onChange={(e) => handleSegmentChange(idx, e.target.value)}
                      onKeyDown={(e) => handleSegmentKeyDown(idx, e.key, seg)}
                    />
                  ))}
                </div>

                <button
                  className="rounded-lg bg-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-blue-100 hover:text-blue-600"
                  type="button"
                  onClick={() => segmentRefs.current[0]?.focus()}
                >
                  Edit
                </button>

                <span
                  className={`grid h-6 w-6 place-items-center rounded-full text-sm font-bold transition ${
                    isCardValid
                      ? "scale-100 bg-blue-100 text-blue-600 opacity-100"
                      : "scale-90 bg-sky-100 text-sky-500 opacity-0"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Enter the 16-digit card number on the card
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 text-sm font-semibold text-slate-800">
                CVV Number
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]">
                <input
                  className="w-full bg-transparent text-base text-slate-900 outline-none"
                  type={showCvv ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="***"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
                <button
                  className="rounded-lg bg-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-blue-100 hover:text-blue-600"
                  type="button"
                  onClick={() => setShowCvv((v) => !v)}
                >
                  •••
                </button>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Enter the 3 or 4 digit number on the card
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 text-sm font-semibold text-slate-800">
                Expiry Date
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]">
                  <input
                    className="w-full bg-transparent text-base text-slate-900 outline-none"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="MM"
                    value={expMonth}
                    onChange={(e) => handleExpiryChange(e.target.value, "month")}
                  />
                </div>
                <div className="px-1 text-sm font-bold text-slate-400">/</div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]">
                  <input
                    className="w-full bg-transparent text-base text-slate-900 outline-none"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="YY"
                    value={expYear}
                    onChange={(e) => handleExpiryChange(e.target.value, "year")}
                  />
                </div>
              </div>
            </div>

            <button
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-80 ${
                payState === "loading" ? "pointer-events-none" : ""
              }`}
              onClick={handlePay}
              disabled={payState !== "idle"}
            >
              <span
                className={`h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white ${
                  payState === "loading" ? "inline-block" : "hidden"
                }`}
                aria-hidden="true"
              />
              <span
                className={`grid h-4 w-4 place-items-center rounded-full bg-emerald-500 text-[0.65rem] font-bold ${
                  payState === "success" ? "inline-grid" : "hidden"
                }`}
                aria-hidden="true"
              >
                ✓
              </span>
              <span className={payState === "success" ? "hidden" : "inline"}>Pay Now</span>
            </button>
          </div>

          <div>
            <div className="relative h-[200px] overflow-hidden rounded-[20px] bg-gradient-to-br from-blue-800 via-blue-600 to-sky-400 p-5 text-white shadow-[0_20px_50px_rgba(37,99,235,0.25)]">
              <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10" />
              <div className="flex items-start justify-between">
                <div className="h-8 w-11 rounded-lg bg-gradient-to-br from-amber-200 to-amber-400" />
                <div className="relative h-4 w-7 rounded-t-full border-t-2 border-white/70">
                  <div className="absolute left-1/2 top-1 -translate-x-1/2 rounded-t-full border-t-2 border-white/60 w-4" />
                  <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-t-full border-t-2 border-white/60 w-2" />
                </div>
              </div>
              <div className="mt-6 text-[1.1rem] font-semibold tracking-[0.2em]">
                {previewNumber}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="text-[0.7rem] opacity-70">Card Holder</div>
                  <strong className="text-[0.95rem]">{previewName}</strong>
                </div>
                <div>
                  <div className="text-[0.7rem] opacity-70">Expires</div>
                  <strong className="text-[0.95rem]">
                    {previewExpiry === "MM/YY" ? DEFAULT_EXPIRY : previewExpiry}
                  </strong>
                </div>
                <div className="flex items-center">
                  <div className={`${brand === "mastercard" ? "inline-flex" : "hidden"} items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1 text-[0.85rem] font-bold`}
                  >
                    <span className="inline-block h-5 w-5 rounded-full bg-orange-400" />
                    <span className="-ml-2 inline-block h-5 w-5 rounded-full bg-red-500" />
                  </div>
                  <div className={`${brand === "visa" ? "inline-flex" : "hidden"} items-center rounded-lg bg-slate-900/30 px-2 py-1 text-[0.85rem] font-bold`}
                  >
                    VISA
                  </div>
                  <div className={`${brand === "amex" ? "inline-flex" : "hidden"} items-center rounded-lg bg-sky-700/30 px-2 py-1 text-[0.85rem] font-bold`}
                  >
                    AMEX
                  </div>
                  <div className={`${brand === "unknown" ? "inline-flex" : "hidden"} items-center rounded-lg bg-slate-400/25 px-2 py-1 text-[0.85rem] font-bold`}
                  >
                    CARD
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-[18px] border border-slate-200 bg-slate-50 p-5">
              <div className="mb-2 flex items-center justify-between text-[0.92rem] text-slate-700">
                <span>Company</span>
                <strong>Apple</strong>
              </div>
              <div className="mb-2 flex items-center justify-between text-[0.92rem] text-slate-700">
                <span>Order Number</span>
                <strong>1266201</strong>
              </div>
              <div className="mb-2 flex items-center justify-between text-[0.92rem] text-slate-700">
                <span>Product</span>
                <strong>MacBook Air</strong>
              </div>
              <div className="mb-2 flex items-center justify-between text-[0.92rem] text-slate-700">
                <span>VAT (20%)</span>
                <strong>$100.00</strong>
              </div>
              <div className="my-4 border-t border-dashed border-slate-300" />
              <div className="flex items-center justify-between text-xl font-bold text-slate-900">
                <div>
                  <div className="text-sm font-semibold text-slate-500">You have to Pay</div>
                  $549.99 <small className="text-sm font-semibold text-slate-500">USD</small>
                </div>
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-600">🧾</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
