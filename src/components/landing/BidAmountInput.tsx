"use client";

import React from "react";
import AmountInput from "@/components/ui/AmountInput";

type BidAmountInputProps = React.ComponentProps<typeof AmountInput>;

export default function BidAmountInput({
  placeholder = "Enter amount",
  ariaLabel = "Enter bid amount",
  ...props
}: BidAmountInputProps) {
  return <AmountInput placeholder={placeholder} ariaLabel={ariaLabel} {...props} />;
}
