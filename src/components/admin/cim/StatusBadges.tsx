import type { CategoryStatus, ItemCondition, ItemStatus, ItemType, PromotionTier } from "./types";
import { categoryStatusStyles, conditionStyles, itemStatusStyles, itemTypeIconLabel, tierStyles } from "./utils";

export function CategoryStatusBadge({ status }: { status: CategoryStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${categoryStatusStyles[status]}`}>{status}</span>;
}

export function ItemStatusBadge({ status }: { status: ItemStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${itemStatusStyles[status]}`}>{status}</span>;
}

export function ConditionBadge({ condition }: { condition: ItemCondition }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${conditionStyles[condition]}`}>{condition.replace("_", " ")}</span>;
}

export function ItemTypeBadge({ itemType }: { itemType: ItemType }) {
  return <span className="inline-flex rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-slate-200">{itemTypeIconLabel[itemType]}</span>;
}

export function TierBadge({ tier }: { tier: PromotionTier }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs uppercase ${tierStyles[tier]}`}>{tier}</span>;
}
