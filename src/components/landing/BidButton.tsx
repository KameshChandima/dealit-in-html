import React from "react";
import { Gavel } from "lucide-react";

type BidButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  label?: string;
  endedLabel?: string;
  ended?: boolean;
  iconClassName?: string;
  labelClassName?: string;
};

export default function BidButton({
  label = "Bid",
  endedLabel = "Ended",
  ended = false,
  iconClassName = "h-5 w-5",
  labelClassName = "",
  className = "",
  ...props
}: BidButtonProps) {
  const isEnded = Boolean(ended || props.disabled);
  const finalLabel = isEnded ? endedLabel : label;
  const isDisabled = Boolean(props.disabled || isEnded);

  return (
    <button
      type="button"
      {...props}
      disabled={isDisabled}
      className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#0F828C] to-[#3AD7C6] font-bold text-white shadow-[0_12px_30px_rgba(15,130,140,0.35)] transition-all hover:shadow-[0_18px_40px_rgba(15,130,140,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <Gavel className={iconClassName} />
      <span className={labelClassName}>{finalLabel}</span>
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    </button>
  );
}
