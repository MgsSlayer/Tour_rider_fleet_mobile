import { useEffect, useState } from "react";

import { api } from "@/api/client";
import { type DateFormat, dateTexts } from "@/lib/dates";

import type { Quote } from "./quote";

type SettingsReply = { settings: { formats?: { admin?: DateFormat } } };
type RatesReply = { vehicles: { sn: string; pics?: string }[] };

// fetched once per app session and shared by every screen; a failed fetch is tried again next time
let formatPromise: Promise<DateFormat | undefined> | null = null;
let photosPromise: Promise<Record<string, string>> | null = null;

export function useAdminDates() {
  const [dates, setDates] = useState(() => dateTexts());
  useEffect(() => {
    formatPromise ??= api<SettingsReply>("/api/settings").then((r) => r.settings.formats?.admin);
    formatPromise.then((f) => setDates(dateTexts(f))).catch(() => (formatPromise = null));
  }, []);
  return dates;
}

// each vehicle's first photo by S/N, as the web card shows it
export function useVehiclePhotos() {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  useEffect(() => {
    photosPromise ??= api<RatesReply>("/api/vehicles/rates").then((r) => {
      const out: Record<string, string> = {};
      for (const v of r.vehicles) {
        const first = (v.pics || "").split("|")[0].trim();
        if (v.sn && first) out[v.sn] = first;
      }
      return out;
    });
    photosPromise.then(setPhotos).catch(() => (photosPromise = null));
  }, []);
  return photos;
}

// the list's copy of each request, so the details screen can show it at once while it fetches a fresh one
const seen = new Map<string, Quote>();
export const rememberQuotes = (quotes: Quote[]) => quotes.forEach((q) => seen.set(q._id, q));
export const seenQuote = (id: string) => seen.get(id);

// a request for a form screen: the copy already on hand, fetched only when there is none
export function useQuote(id: string) {
  const [quote, setQuote] = useState<Quote | undefined>(() => seen.get(id));
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (seen.has(id)) return;
    api<{ quote: Quote }>(`/api/quotes/${id}`)
      .then((r) => {
        seen.set(id, r.quote);
        setQuote(r.quote);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load this request"));
  }, [id]);
  return { quote, error };
}

// a green message a form leaves for the details screen to show once when it comes back into view
const notices = new Map<string, string>();
export const leaveNotice = (id: string, text: string) => notices.set(id, text);
export function takeNotice(id: string) {
  const text = notices.get(id);
  notices.delete(id);
  return text;
}
