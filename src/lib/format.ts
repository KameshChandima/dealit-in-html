export function formatCurrency(amount: number, currency = "LKR") {
    if (Number.isNaN(amount)) return `${currency} 0`;
    return new Intl.NumberFormat("en-LK", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}
