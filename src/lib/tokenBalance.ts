"use client";

import { useCallback, useEffect, useState } from "react";

const TOKEN_BALANCE_KEY = "dealit_token_balance";
export const DEFAULT_TOKEN_BALANCE = 1915;

function readTokenBalance(fallback = DEFAULT_TOKEN_BALANCE) {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(TOKEN_BALANCE_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function writeTokenBalance(value: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_BALANCE_KEY, String(value));
  window.dispatchEvent(
    new CustomEvent("token-balance-updated", { detail: value }),
  );
}

export function setTokenBalance(value: number) {
  const next = Math.max(0, Math.round(value));
  writeTokenBalance(next);
  return next;
}

export function adjustTokenBalance(delta: number) {
  const current = readTokenBalance(DEFAULT_TOKEN_BALANCE);
  return setTokenBalance(current + delta);
}

export function useTokenBalance(fallback = DEFAULT_TOKEN_BALANCE) {
  const [balance, setBalanceState] = useState(fallback);

  useEffect(() => {
    setBalanceState(readTokenBalance(fallback));

    const onStorage = (event: StorageEvent) => {
      if (event.key !== TOKEN_BALANCE_KEY) return;
      const next = event.newValue ? Number(event.newValue) : NaN;
      setBalanceState(Number.isFinite(next) ? next : fallback);
    };

    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      setBalanceState(Number.isFinite(detail) ? detail : readTokenBalance(fallback));
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("token-balance-updated", onCustom as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(
        "token-balance-updated",
        onCustom as EventListener,
      );
    };
  }, [fallback]);

  const setBalance = useCallback((value: number) => {
    const next = setTokenBalance(value);
    setBalanceState(next);
    return next;
  }, []);

  const adjustBalance = useCallback(
    (delta: number) => {
      const next = adjustTokenBalance(delta);
      setBalanceState(next);
      return next;
    },
    [],
  );

  return { balance, setBalance, adjustBalance };
}
