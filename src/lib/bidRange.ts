function parseAmount(value: string | number) {
    if (typeof value === "number") {
        return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
    }
    const num = Number(String(value).replace(/[^\d]/g, ""));
    return Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
}

function getRangeStep(amount: number) {
    if (amount < 200_000) return 2_500;
    if (amount < 2_000_000) return 5_000;
    if (amount < 5_000_000) return 5_000;
    return 10_000;
}

function formatCompactM(amount: number) {
    return (amount / 100_000).toFixed(2).replace(/\.?0+$/, "");
}

export function formatBidRange(value: string | number) {
    const amount = parseAmount(value);
    if (amount <= 0) return "0-0 Million";

    const step = getRangeStep(amount);
    const lower = Math.floor(amount / step) * step;
    const upper = lower + step;

    return `${formatCompactM(lower)}-${formatCompactM(upper)} Million`;
}
