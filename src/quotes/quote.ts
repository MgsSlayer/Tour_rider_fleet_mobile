import { colors } from "@/constants/theme";

// the fields the list reads from GET /api/quotes; the backend sends more
export type Quote = {
  _id: string;
  kind?: "vehicle" | "open";
  status: "pending" | "accepted" | "declined" | "awaiting_payment" | "paid";
  customer: { name: string; email: string; phone?: string };
  reservationNumber?: string;
  vehicle?: { name?: string; type?: string; sn?: string };
  wants?: { category?: string; city?: string };
  date: string;
  pickupTime: string;
  finalDropoffTime?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
  passengers?: number;
  remainingBalance?: number;
  remainingBalancePaid?: boolean;
  balanceFromChange?: boolean;
  affiliate?: { status?: "pending" | "accepted" | "declined" };
  broker?: { name?: string };
  deletedAt?: string | null;
  createdAt: string;
};

export type Stage = "pending" | "accepted" | "awaiting_payment" | "deposit_paid" | "paid_in_full" | "declined" | "deleted";

// the rules below mirror frontend/js/requests.js so the app and the web agree on every request
export const owesBalance = (q: Quote) => Number(q.remainingBalance) > 0 && !q.remainingBalancePaid;

export function stageOf(q: Quote): Stage {
  if (q.deletedAt) return "deleted";
  if (q.status === "paid") return owesBalance(q) ? "deposit_paid" : "paid_in_full";
  return q.status;
}

export const STAGE_LABELS: Record<Stage, string> = {
  pending: "pending",
  accepted: "accepted",
  awaiting_payment: "awaiting payment",
  deposit_paid: "deposit paid",
  paid_in_full: "paid in full",
  declined: "declined",
  deleted: "deleted",
};

// the list's filter, in the web dashboard's order; "" asks for every request
export const FILTERS: { value: Stage | ""; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "awaiting_payment", label: "Awaiting payment" },
  { value: "deposit_paid", label: "Deposit paid" },
  { value: "paid_in_full", label: "Paid in full" },
  { value: "declined", label: "Declined" },
  { value: "deleted", label: "Deleted" },
  { value: "", label: "All" },
];

export const OWNER_LABELS = {
  pending: "Waiting for owner",
  accepted: "Owner available",
  declined: "Owner not available",
};

// mirrors CATEGORIES and CITIES in backend/src/services/fleetService.js
const WANTS_LABELS: Record<string, string> = {
  any: "Any vehicle",
  "party-bus": "Party bus",
  "van-bus": "Van, bus or coach",
  "limo-suv": "Limo, SUV or sedan",
  nynj: "NY/NJ",
  miami: "Miami",
};
export const wantsLabel = (w: Quote["wants"] = {}) =>
  [WANTS_LABELS[w.category ?? ""], WANTS_LABELS[w.city ?? ""]].filter(Boolean).join(" · ");

export type BadgeColors = { bg: string; fg: string };

// .badge-* colours from frontend/css/forms.css
export const STAGE_BADGE: Record<Stage, BadgeColors> = {
  pending: { bg: "transparent", fg: colors.accent },
  accepted: { bg: "rgba(40,167,69,0.15)", fg: "#7ee29b" },
  awaiting_payment: { bg: "rgba(245,166,35,0.15)", fg: colors.accent },
  deposit_paid: { bg: "rgba(90,160,255,0.15)", fg: "#8ab8ff" },
  paid_in_full: { bg: "rgba(40,167,69,0.28)", fg: "#4ade80" },
  declined: { bg: "rgba(220,53,69,0.15)", fg: "#ff8a95" },
  deleted: { bg: "rgba(255,255,255,0.08)", fg: colors.muted },
};

export const OWNER_BADGE: Record<keyof typeof OWNER_LABELS, BadgeColors> = {
  pending: { bg: "rgba(245,166,35,0.15)", fg: colors.accent },
  accepted: { bg: "rgba(40,167,69,0.15)", fg: "#7ee29b" },
  declined: { bg: "rgba(220,53,69,0.15)", fg: "#ff8a95" },
};

export const BROKER_BADGE: BadgeColors = { bg: "rgba(168,120,255,0.16)", fg: "#c9a8ff" };
