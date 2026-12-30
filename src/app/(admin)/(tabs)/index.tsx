import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import { api } from "@/api/client";
import { QuoteCard } from "@/components/quote-card";
import { StatusFilter } from "@/components/status-filter";
import { colors, fonts, radius } from "@/constants/theme";
import { rememberQuotes, useAdminDates, useVehiclePhotos } from "@/quotes/lookups";
import { type Quote, type Stage, STAGE_LABELS } from "@/quotes/quote";

type QuotesReply = { quotes: Quote[] };

export default function QuoteRequests() {
  const [status, setStatus] = useState<Stage | "">("pending");
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const dates = useAdminDates();
  const photos = useVehiclePhotos();
  // only the newest load may fill the list, so a slow reply can't overwrite a newer filter
  const latest = useRef(0);

  async function load(which: Stage | "") {
    const ticket = ++latest.current;
    try {
      const reply = await api<QuotesReply>(`/api/quotes${which ? `?status=${which}` : ""}`);
      if (ticket !== latest.current) return;
      rememberQuotes(reply.quotes);
      setQuotes(reply.quotes);
      setError(null);
    } catch (err) {
      if (ticket !== latest.current) return;
      setError(err instanceof Error ? err.message : "Could not load requests");
    }
  }

  useEffect(() => {
    setQuotes(null);
    setError(null);
    load(status);
  }, [status]);

  // quietly refreshed on each return from a request, so a change made there shows here too;
  // the filter is read from a ref so changing it doesn't trigger this as well as the load above
  const shown = useRef(false);
  const current = useRef(status);
  useEffect(() => {
    current.current = status;
  }, [status]);
  useFocusEffect(
    useCallback(() => {
      if (shown.current) load(current.current);
      shown.current = true;
    }, []),
  );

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
          <QuoteCard
            quote={item}
            photo={photos[item.vehicle?.sn ?? ""]}
            dates={dates}
            onPress={() => router.push(`/request/${item._id}`)}
          />
        )}
        contentContainerStyle={styles.list}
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
    paddingBottom: 16,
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
