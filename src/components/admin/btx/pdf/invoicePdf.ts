import type { Transaction } from "../types";
import { formatCurrencyLkr, formatDateTime } from "../utils";

export function downloadInvoicePdf(transaction: Transaction) {
  if (typeof window === "undefined") return;

  // Mock PDF generator: writes invoice text content into a downloadable PDF-typed blob.
  const content = [
    `Invoice: ${transaction.invoiceNumber}`,
    `Transaction: ${transaction.id}`,
    `Date: ${formatDateTime(transaction.invoiceDate)}`,
    `Buyer: ${transaction.buyer.name}`,
    `Seller: ${transaction.seller.name}`,
    `Auction: ${transaction.auctionTitle}`,
    `Item Price: ${formatCurrencyLkr(transaction.amountBreakdown.itemPrice)}`,
    `Shipping: ${formatCurrencyLkr(transaction.amountBreakdown.shippingCost)}`,
    `Tax: ${formatCurrencyLkr(transaction.amountBreakdown.tax)}`,
    `Fees: ${formatCurrencyLkr(transaction.amountBreakdown.buyersPremium)}`,
    `Total: ${formatCurrencyLkr(transaction.amountBreakdown.total)}`,
  ].join("\n");

  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${transaction.invoiceNumber}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}
