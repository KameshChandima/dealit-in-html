"use client";

import { useMemo, useState } from "react";
import type { PricingSettings } from "./types";
import { calculateFeeBreakdown, formatCurrency } from "./utils";
import { FieldGrid, FieldLabel, Input, Select } from "./SettingsForm";

type Props = {
  pricing: PricingSettings;
};

export function FeeCalculator({ pricing }: Props) {
  const [itemPrice, setItemPrice] = useState(1200);
  const [shipping, setShipping] = useState(25);
  const [category, setCategory] = useState("Luxury Watches");
  const [addOnIds, setAddOnIds] = useState<string[]>([]);

  const categoryOptions = useMemo(() => pricing.listingFee.categoryFees.map((row) => row.category), [pricing]);

  const breakdown = useMemo(
    () => calculateFeeBreakdown(pricing, { itemPrice, shipping, category, addOnIds }),
    [pricing, itemPrice, shipping, category, addOnIds],
  );

  return (
    <div className="space-y-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
      <h3 className="text-sm font-semibold text-cyan-100">Price Preview / Calculator</h3>
      <FieldGrid>
        <FieldLabel label="Item Price">
          <Input type="number" min={0} step="0.01" value={itemPrice} onChange={(event) => setItemPrice(Number(event.target.value))} />
        </FieldLabel>
        <FieldLabel label="Shipping">
          <Input type="number" min={0} step="0.01" value={shipping} onChange={(event) => setShipping(Number(event.target.value))} />
        </FieldLabel>
        <FieldLabel label="Category">
          <Select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categoryOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel label="Add-ons">
          <div className="rounded-lg border border-white/10 bg-white/5 p-2">
            {pricing.addOnFees.map((fee) => (
              <label key={fee.id} className="flex items-center justify-between py-1 text-xs text-slate-200">
                <span>{fee.featureName}</span>
                <input
                  type="checkbox"
                  checked={addOnIds.includes(fee.id)}
                  onChange={() =>
                    setAddOnIds((prev) =>
                      prev.includes(fee.id) ? prev.filter((id) => id !== fee.id) : [...prev, fee.id],
                    )
                  }
                />
              </label>
            ))}
          </div>
        </FieldLabel>
      </FieldGrid>

      <div className="grid gap-2 rounded-lg border border-white/10 bg-[#0d1324] p-3 text-sm md:grid-cols-2">
        <p className="text-slate-300">Listing Fee: <span className="font-medium text-white">{formatCurrency(breakdown.listingFee, pricing.currency.primary)}</span></p>
        <p className="text-slate-300">Final Value Fee: <span className="font-medium text-white">{formatCurrency(breakdown.finalValueFee, pricing.currency.primary)}</span></p>
        <p className="text-slate-300">Shipping Fee: <span className="font-medium text-white">{formatCurrency(breakdown.shippingFee, pricing.currency.primary)}</span></p>
        <p className="text-slate-300">Buyer Protection: <span className="font-medium text-white">{formatCurrency(breakdown.buyerProtectionFee, pricing.currency.primary)}</span></p>
        <p className="text-slate-300">Add-on Fees: <span className="font-medium text-white">{formatCurrency(breakdown.addOnFees, pricing.currency.primary)}</span></p>
        <p className="text-cyan-100">Total Fees: <span className="font-semibold text-cyan-200">{formatCurrency(breakdown.total, pricing.currency.primary)}</span></p>
      </div>
    </div>
  );
}
