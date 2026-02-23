import { Building2, CreditCard, Landmark, Wallet } from "lucide-react";
import type { PaymentMethod } from "./types";
import { paymentMethodLabel } from "./utils";

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  const icon =
    method === "credit_card" ? <CreditCard className="h-4 w-4" /> :
    method === "paypal" ? <Wallet className="h-4 w-4" /> :
    method === "bank_transfer" ? <Landmark className="h-4 w-4" /> :
    method === "apple_pay" ? <Building2 className="h-4 w-4" /> :
    <Building2 className="h-4 w-4" />;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-slate-200">
      {icon}
      {paymentMethodLabel[method]}
    </span>
  );
}
