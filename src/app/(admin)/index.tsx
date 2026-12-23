import { useEffect, useRef, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/api/client";
import { QuoteCard } from "@/components/quote-card";
import { StatusFilter } from "@/components/status-filter";
import { colors, fonts, radius } from "@/constants/theme";
import { type DateFormat, dateTexts } from "@/lib/dates";
import { type Quote, type Stage, STAGE_LABELS } from "@/quotes/quote";

type QuotesReply = { quotes: Quote[] };
type SettingsReply = { settings: { formats?: { admin?: DateFormat } } };
type RatesReply = { vehicles: { sn: string; pics?: string }[] };

// each vehicle's first photo by S/N, as the web card shows it
function firstPhotos(vehicles: RatesReply["vehicles"]) {
  const out: Record<string, string> = {};
  for (const v of vehicles) {
    const first = (v.pics || "").split("|")[0].trim();
    if (v.sn && first) out[v.sn] = first;
  }
  return out;
}

export default function QuoteRequests() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Stage | "">("pending");
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [dates, setDates] = useState(() => dateTexts());
  const [photos, setPhotos] = useState<Record<string, string>>({});
  // only the newest load may fill the list, so a slow reply can't overwrite a newer filter
  const latest = useRef(0);

  async function load(which: Stage | "") {
    const ticket = ++latest.current;
    try {
      const reply = await api<QuotesReply>(`/api/quotes${which ? `?status=${which}` : ""}`);
      if (ticket !== latest.current) return;
      setQuotes(reply.quotes);
      setError(null);
    } catch (err) {
      if (ticket !== latest.current) return;
      setError(err instanceof Error ? err.message : "Could not load requests");
    }
  }

  // date formats and vehicle photos rarely change, so they load once per visit, as on the web
  useEffect(() => {
    api<SettingsReply>("/api/settings")
      .then((r) => setDates(dateTexts(r.settings.formats?.admin)))
      .catch(() => {});
    api<RatesReply>("/api/vehicles/rates")
      .then((r) => setPhotos(firstPhotos(r.vehicles)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setQuotes(null);
    setError(null);
    load(status);
  }, [status]);

  async function refresh() {
    setRefreshing(true);
    await load(status);
    setRefreshing(false);
  }

  const count = quotes?.length ?? 0;

  return (
    <View style={styles.screen}>
      <StatusFilter value={status} onChange={setStatus} />
      <FlatList
        data={quotes ?? []}
        keyExtractor={(q) => q._id}
        renderItem={({ item }) => (
          <QuoteCard quote={item} photo={photos[item.vehicle?.sn ?? ""]} dates={dates} />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
        ListHeaderComponent={
          error ? (
            <View style={styles.alert}>
              <Text style={styles.alertText}>{error}</Text>
            </View>
          ) : quotes ? (
            <Text style={styles.count}>
              {`${count} ${status ? STAGE_LABELS[status] : "total"} request${count === 1 ? "" : "s"}`}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          error ? undefined : <Text style={styles.state}>{quotes ? "Nothing here right now." : "Loading…"}</Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.card}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  list: {
    paddingHorizontal: 16,
  },
  count: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 14,
    marginBottom: 12,
  },
  state: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 48,
  },
  alert: {
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  alertText: {
    color: colors.errorText,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
});
