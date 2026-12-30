import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/api/client";
import { Rows, row, Section, Summary } from "@/components/detail-section";
import { Button, Notice } from "@/components/form";
import { QuoteHead } from "@/components/quote-head";
import { colors, fonts, radius } from "@/constants/theme";
import type { DateTexts } from "@/lib/dates";
import { leaveNotice, rememberQuotes, seenQuote, takeNotice, useAdminDates, useVehiclePhotos } from "@/quotes/lookups";
import {
  balanceHow,
  CHARGE_LABELS,
  chargeState,
  customerCode,
  describeDiscount,
  methodLabel,
  money,
  paymentState,
  quoteHistoryText,
  summaryRows,
} from "@/quotes/payment";
import { OWNER_LABELS, owesBalance, type Quote, TRIP_TYPE_LABELS, tripMapUrl, tripStops, wantsLabel } from "@/quotes/quote";

// the web's two delete steps: a pending request goes to the Deleted list, and from there it can go for good
const DELETE_STEPS = {
  delete: {
    method: "PATCH",
    path: "/delete",
    title: "Delete this request?",
    confirm: "Delete request",
    message: "It moves to the Deleted list, where you can delete it for good. Nobody is emailed, and any promo code on it can be used again.",
    done: "Request moved to the Deleted list.",
  },
  purge: {
    method: "DELETE",
    path: "",
    title: "Delete for good?",
    confirm: "Delete for good",
    message: "The request is removed completely. This can't be undone.",
    done: "Request deleted for good.",
  },
} as const;
type DeleteStep = keyof typeof DELETE_STEPS;

export default function RequestDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const dates = useAdminDates();
  const photos = useVehiclePhotos();
  // the list's copy shows at once; the fresh one replaces it when it arrives
  const [quote, setQuote] = useState<Quote | undefined>(() => seenQuote(id));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | undefined>();
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function askToDelete(step: DeleteStep) {
    const s = DELETE_STEPS[step];
    Alert.alert(s.title, s.message, [
      { text: "Cancel", style: "cancel" },
      { text: s.confirm, style: "destructive", onPress: () => remove(step) },
    ]);
  }

  async function remove(step: DeleteStep) {
    const s = DELETE_STEPS[step];
    setDeleting(true);
    setNotice(undefined);
    try {
      await api(`/api/quotes/${id}${s.path}`, { method: s.method });
      // the list says what happened, since the request is no longer in the list it came from
      leaveNotice("list", s.done);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this request");
      setDeleting(false);
    }
  }

  async function load() {
    try {
      const reply = await api<{ quote: Quote }>(`/api/quotes/${id}`);
      rememberQuotes([reply.quote]);
      setQuote(reply.quote);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this request");
    }
  }

  // fresh on every return too, so what a form just changed shows straight away
  useFocusEffect(
    useCallback(() => {
      setNotice(takeNotice(id));
      load();
    }, [id]),
  );

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.card}
        />
      }
    >
      {notice ? <Notice tone="ok" text={notice} /> : null}
      {error ? <Notice tone="error" text={error} /> : null}
      {quote ? (
        <Details
          quote={quote}
          dates={dates}
          photo={photos[quote.vehicle?.sn ?? ""]}
          onDelete={askToDelete}
          deleting={deleting}
        />
      ) : error ? null : (
        <Text style={styles.state}>Loading…</Text>
      )}
    </ScrollView>
  );
}

// the web card's sections without its buttons: Customer, Trip, Quote or Payment, Driver, Charges, Emails
type DetailsProps = {
  quote: Quote;
  dates: DateTexts;
  photo?: string;
  onDelete: (step: DeleteStep) => void;
  deleting: boolean;
};

function Details({ quote: q, dates, photo, onDelete, deleting }: DetailsProps) {
  const isPending = q.status === "pending";
  const paid = q.status === "paid";
  const deleted = !!q.deletedAt;
  const stops = tripStops(q);
  const mapUrl = tripMapUrl(q);
  const code = customerCode(q);
  const pay = paymentState(q);
  const driver = q.driver || {};
  const charges = q.extraCharges || [];
  const owner = q.affiliate?.status
    ? `${q.affiliate.email} · ${OWNER_LABELS[q.affiliate.status].toLowerCase()}${
        q.affiliate.declineReason ? ` — “${q.affiliate.declineReason}”` : ""
      }`
    : null;
  const requested = q.requestedVehicle?.sn
    ? `${q.requestedVehicle.name || q.requestedVehicle.type || "Vehicle"} · S/N ${q.requestedVehicle.sn}, offered the vehicle above instead`
    : null;

  return (
    <>
      <View style={styles.headCard}>
        <QuoteHead quote={q} photo={photo} />
      </View>

      <Section title="Customer">
        <Rows items={[row("Email", q.customer.email), row("Phone", q.customer.phone)]} />
        {deleted ? null : (
          <View style={styles.actions}>
            <Button label="Email customer" onPress={() => router.push(`/request/${q._id}/email`)} />
            <Button label="Correct email" onPress={() => router.push(`/request/${q._id}/customer-email`)} />
          </View>
        )}
      </Section>

      <Section title="Trip">
        <Rows
          items={[
            row("Date", dates.day(q.date)),
            row("Time", `${dates.clock(q.pickupTime)}${q.finalDropoffTime ? ` → ${dates.clock(q.finalDropoffTime)}` : ""}`),
            q.kind === "open" ? row("Wanted", wantsLabel(q.wants)) : null,
            row("S/N", q.vehicle?.sn),
            row("Requested", requested),
            row("Trip type", TRIP_TYPE_LABELS[q.tripType ?? ""] || q.tripType),
            row("Passengers", q.passengers),
            row("Pick-up", q.pickupAddress),
            ...stops.map((s, i) => row(stops.length > 1 ? `Stop ${i + 1}` : "Stop over", s, `stop-${i}`)),
            row("Drop-off", q.dropoffAddress),
            row("Message", q.message),
            row("Owner", owner),
            row("Received", dates.moment(q.createdAt)),
          ]}
        />
        {mapUrl ? (
          <View style={styles.actions}>
            <Button
              label="View trip on map"
              onPress={() =>
                Linking.openURL(mapUrl).catch(() =>
                  Alert.alert("Couldn't open the map", "Google Maps couldn't be opened on this phone."),
                )
              }
            />
          </View>
        ) : null}
      </Section>

      {isPending && !deleted ? (
        <Section title="Quote" state="Not sent yet">
          {code ? <Rows items={[row("Promo code", `${code.code} · ${describeDiscount(code)}`)]} /> : null}
          <View style={code ? styles.actions : styles.actionsAlone}>
            <Button
              variant="danger"
              label="Delete request"
              busyLabel="Deleting…"
              busy={deleting}
              onPress={() => onDelete("delete")}
            />
          </View>
        </Section>
      ) : null}

      {!isPending ? (
        <Section title="Payment" state={pay.text} tone={pay.tone}>
          {q.quotedAmount ? (
            <Summary
              rows={summaryRows(q)}
              total={q.figures ? [q.figures.byCard ? "Total by card" : "Total", money(q.figures.total)] : undefined}
            />
          ) : null}
          <Rows
            divided={!!q.quotedAmount}
            items={[
              (q.quoteHistory || []).length > 1 ? row("Sent", quoteHistoryText(q, dates)) : null,
              row("Your message", q.adminMessage),
              q.paymentMethod
                ? row("Method", `${methodLabel(q.paymentMethod)}${Number(q.processingFee) > 0 ? ` · ${money(q.processingFee)} fee` : " · no fee"}`)
                : null,
              q.gratuity?.customerChooses
                ? row(
                    "Gratuity",
                    q.gratuity.method
                      ? `${q.gratuity.percent}% (${money(q.gratuity.amount)}), ${q.gratuity.method === "online" ? "added online" : "cash to driver"}`
                      : "Customer chooses at checkout",
                  )
                : null,
              q.quotedAmount && q.depositRate
                ? row(
                    "Deposit",
                    q.depositRate < 1
                      ? `${Math.round(q.depositRate * 100)}%${q.figures?.deposit ? ` (${money(q.figures.deposit)} by card)` : ""}`
                      : "Full payment only",
                  )
                : null,
              q.amountPaid ? row("Paid", money(q.amountPaid)) : null,
              paid && owesBalance(q) ? row("Balance", `${money(q.figures?.balanceDue)} · ${balanceHow(q)}`) : null,
              q.balanceOutside
                ? row(
                    "Balance",
                    `${money(q.balanceOutside.amount)} paid by ${q.balanceOutside.label}, recorded ${dates.instant(q.balanceOutside.at)}${
                      q.balanceOutside.note ? ` · “${q.balanceOutside.note}”` : ""
                    }`,
                    "balance-outside",
                  )
                : null,
              q.changedAfterPayment ? row("Changed", `After payment, ${dates.instant(q.changedAfterPayment)}`) : null,
              q.refundDue?.amount ? row("Refund due", `${money(q.refundDue.amount)} to the customer`) : null,
              q.refunds?.length
                ? row("Refunded", q.refunds.map((r) => `${money(r.amount)} · ${dates.instant(r.at)}`).join("\n"))
                : null,
              row("Declined", q.declineReason),
            ]}
          />
        </Section>
      ) : null}

      {paid ? (
        <Section
          title="Driver"
          state={driver.sentAt ? `Sent ${dates.instant(driver.sentAt)}` : "Not sent yet"}
          tone={driver.sentAt ? "good" : "plain"}
        >
          {driver.sentAt ? (
            <Rows
              items={[
                row("Name", driver.name),
                row("Phone", driver.phone),
                row("Email", driver.email),
                row("Vehicle", driver.vehicle),
              ]}
            />
          ) : null}
          <View style={styles.actions}>
            <Button
              variant={driver.sentAt ? "plain" : "main"}
              label={driver.sentAt ? "Change driver details" : "Add driver details"}
              onPress={() => router.push(`/request/${q._id}/driver`)}
            />
          </View>
        </Section>
      ) : null}

      {paid ? (
        <Section title="Charges" state={charges.length ? `${charges.length} added` : "None"}>
          {charges.length
            ? charges.map((x) => (
                <View key={x._id} style={styles.item}>
                  <Text style={styles.itemWhat}>
                    <Text style={styles.itemStrong}>{CHARGE_LABELS[x.kind ?? ""] || "Other"}</Text>
                    {x.description ? ` · ${x.description}` : ""}
                  </Text>
                  <Text style={styles.itemMeta}>{`${money(x.total ?? x.amount)} · ${chargeState(x)}`}</Text>
                </View>
              ))
            : null}
        </Section>
      ) : null}

      {deleted ? (
        <Section title="Deleted" state={dates.instant(q.deletedAt!)}>
          <View style={styles.actionsAlone}>
            <Button
              variant="danger"
              label="Delete for good"
              busyLabel="Deleting…"
              busy={deleting}
              onPress={() => onDelete("purge")}
            />
          </View>
        </Section>
      ) : q.messages?.length ? (
        <Section title="Emails" state={`${q.messages.length} sent`}>
          {q.messages.map((m, i) => (
            <View key={`${m.sentAt}-${i}`} style={styles.item}>
              <Text style={styles.itemWhat}>{m.subject}</Text>
              <Text style={styles.itemMeta}>{dates.moment(m.sentAt)}</Text>
            </View>
          ))}
        </Section>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
  },
  headCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 20,
  },
  // a charge or email, as .xc-item on the web
  item: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    marginBottom: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  itemWhat: {
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  itemStrong: {
    fontFamily: fonts.bold,
  },
  itemMeta: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
    marginTop: 3,
  },
  actions: {
    gap: 8,
    marginTop: 14,
  },
  // buttons straight under a section's heading, with no rows above them
  actionsAlone: {
    gap: 8,
    marginTop: 4,
  },
  state: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 48,
  },
});
