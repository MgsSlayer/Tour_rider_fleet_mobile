import type { DateTexts } from "@/lib/dates";

import { type Discount, type ExtraCharge, owesBalance, type Quote } from "./quote";

// wording and sums mirror frontend/js/requests.js, so the Payment section reads as it does on the web
export const money = (n?: number) => `$${Number(n ?? 0).toFixed(2)}`;
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const METHOD_LABELS: Record<string, string> = {
  card: "Card",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  cash_app: "Cash App",
  paypal: "PayPal",
  venmo: "Venmo",
  zelle: "Zelle",
  cash: "Cash",
};
export const methodLabel = (m?: string) => (m ? METHOD_LABELS[m] || m : "offline");

const DISCOUNT_PARTS = ["base", "taxes", "other", "gratuity"];
const PART_LABELS: Record<string, string> = { base: "base fare", taxes: "taxes", other: "other charges", gratuity: "gratuity" };

export const customerCode = (q: Quote) => (q.discounts || []).find((d) => d.source === "code");

export function describeDiscount(d: Discount) {
  const off = d.type === "percent" ? `${round2(Number(d.value))}% off` : `${money(d.value)} off`;
  const parts = d.appliesTo || [];
  const words = DISCOUNT_PARTS.filter((p) => parts.includes(p)).map((p) => PART_LABELS[p]);
  const list = words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
  const all = DISCOUNT_PARTS.every((p) => parts.includes(p));
  return `${off} ${all ? "the total" : list || "base fare"}`;
}

const discountLabel = (d: Discount) =>
  d.code ? `Discount: ${d.code} (${describeDiscount(d)})` : `Discount (${describeDiscount(d)})`;

// the quote's lines down to the subtotal and fees; the total row comes separately
export function summaryRows(q: Quote): [string, string][] {
  const f = q.figures;
  const discounts = q.discounts || [];
  const off = (n?: number) => `-${money(n)}`;
  const rows: [string, string][] =
    (q.lineItems || []).length || discounts.length
      ? [
          ["Base fare", money(q.baseFare)],
          ...(q.lineItems || []).map((l): [string, string] => [l.label, money(l.amount)]),
          ...discounts.filter((d) => Number(d.amount) > 0).map((d): [string, string] => [discountLabel(d), off(d.amount)]),
          ["Subtotal", money(q.quotedAmount)],
        ]
      : [["Subtotal", money(q.quotedAmount)]];
  if (f?.fee) rows.push([f.byCard ? "Card processing fee" : "Processing fee", money(f.fee)]);
  if (q.gratuity?.method === "online") rows.push([`Gratuity (${q.gratuity.percent}%)`, money(q.gratuity.amount)]);
  const tipOff = round2(discounts.reduce((s, d) => s + (Number(d.tipAmount) || 0), 0));
  if (tipOff > 0) rows.push(["Discount on gratuity", off(tipOff)]);
  return rows;
}

export type Tone = "plain" | "good" | "due";

// what the Payment section's header says about where the money stands
export function paymentState(q: Quote): { text: string; tone: Tone } {
  if (q.status === "declined") return { text: "Declined", tone: "plain" };
  if (q.status === "accepted") return { text: "Quote sent", tone: "plain" };
  if (q.status === "awaiting_payment") return { text: `Waiting for ${methodLabel(q.paymentMethod)} payment`, tone: "plain" };
  if (q.refundDue?.amount) return { text: `${money(q.refundDue.amount)} to refund`, tone: "due" };
  if (owesBalance(q)) return { text: `${money(q.figures?.balanceDue)} due`, tone: "due" };
  return { text: "Paid in full", tone: "good" };
}

// how a balance still owed comes in
export const balanceHow = (q: Quote) =>
  q.squareCardId
    ? "charged to their card on arrival"
    : q.paymentMethod === "zelle" || q.offlineChosenAt
      ? "by Zelle on arrival"
      : "by link on the trip day";

export const quoteHistoryText = (q: Quote, dates: DateTexts) =>
  (q.quoteHistory || []).map((h, i) => `${i ? "updated " : ""}${dates.instant(h.sentAt)} · ${money(h.total)}`).join(" → ");

export const CHARGE_LABELS: Record<string, string> = { damage: "Damage", cleaning: "Cleaning", other: "Other" };

export function chargeState(x: ExtraCharge) {
  if (x.status === "charged") return "Charged to card";
  if (x.status === "paid") return `Paid${x.method ? ` by ${METHOD_LABELS[x.method] || x.method}` : ""}`;
  if (x.offlineChosenAt) return `Awaiting ${METHOD_LABELS[x.method ?? ""] || "Zelle"} payment`;
  return `Payment link sent${x.failureReason ? " (card declined)" : ""}`;
}
