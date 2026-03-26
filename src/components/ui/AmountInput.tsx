"use client";

import React from "react";

function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatLkr(n: number) {
  return `${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

type Props = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  placeholder?: string;
  currency?: string;
  ariaLabel?: string;
  wrapperClassName?: string;
  inputClassName?: string;
  prefixClassName?: string;
  dividerClassName?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onClick?: React.MouseEventHandler<HTMLInputElement>;
};

export default function AmountInput({
  value,
  onChange,
  disabled = false,
  placeholder = "Enter amount",
  currency = "LKR",
  ariaLabel,
  wrapperClassName = "",
  inputClassName = "",
  prefixClassName = "",
  dividerClassName = "",
  onKeyDown,
  onClick,
}: Props) {
  return (
    <div className={`relative ${wrapperClassName}`.trim()}>
      <span
        className={`pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[11px] font-bold uppercase tracking-widest ${prefixClassName}`.trim()}
      >
        {currency}
        <span className={`h-4 w-px ${dividerClassName}`.trim()} />
      </span>
      <input
        type="text"
        inputMode="numeric"
        className={inputClassName}
        value={value ? formatLkr(value) : ""}
        onChange={(e) => onChange(parseLkr(e.target.value))}
        placeholder={disabled ? "Auction ended" : placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        onClick={onClick}
      />
    </div>
  );
}
