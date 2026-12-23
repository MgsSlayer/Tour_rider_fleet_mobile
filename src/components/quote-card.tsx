import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/constants/theme";
import type { DateTexts } from "@/lib/dates";
import {
  BROKER_BADGE,
  type BadgeColors,
  OWNER_BADGE,
  OWNER_LABELS,
  owesBalance,
  type Quote,
  STAGE_BADGE,
  STAGE_LABELS,
  stageOf,
  wantsLabel,
} from "@/quotes/quote";

type Props = { quote: Quote; photo?: string; dates: DateTexts };

// the head of a web dashboard card, then one row per detail so nothing is cut short
export function QuoteCard({ quote: q, photo, dates }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const stage = stageOf(q);
  const isOpen = q.kind === "open" && !q.vehicle?.sn;
  const vehicle = isOpen ? "Open request" : q.vehicle?.name || q.vehicle?.type || "Vehicle";

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        {photo && !photoFailed ? (
          <Image source={{ uri: photo }} style={styles.photo} onError={() => setPhotoFailed(true)} />
        ) : (
          <View style={styles.photo} />
        )}
        <View style={styles.who}>
          <Text style={styles.name}>
            {q.customer.name}
            {q.reservationNumber ? <Text style={styles.ref}>{`  ${q.reservationNumber}`}</Text> : null}
          </Text>
          <Text style={styles.vehicle}>{vehicle}</Text>
        </View>
      </View>

      <View style={styles.badges}>
        <Badge
          label={q.balanceFromChange && owesBalance(q) ? "balance due" : STAGE_LABELS[stage]}
          tone={STAGE_BADGE[stage]}
          bare={stage === "pending"}
        />
        {q.affiliate?.status ? (
          <Badge label={OWNER_LABELS[q.affiliate.status]} tone={OWNER_BADGE[q.affiliate.status]} />
        ) : null}
        {q.broker?.name ? <Badge label={`Broker · ${q.broker.name}`} tone={BROKER_BADGE} /> : null}
      </View>

      <View style={styles.rows}>
        {q.vehicle?.sn ? <Row label="S/N" value={q.vehicle.sn} /> : null}
        {isOpen ? <Row label="Wanted" value={wantsLabel(q.wants)} /> : null}
        <Row label="Date" value={dates.day(q.date)} />
        <Row
          label="Time"
          value={`${dates.clock(q.pickupTime)}${q.finalDropoffTime ? ` → ${dates.clock(q.finalDropoffTime)}` : ""}`}
        />
        {q.passengers ? <Row label="Passengers" value={String(q.passengers)} /> : null}
        {q.pickupAddress ? <Row label="Pick-up" value={q.pickupAddress} /> : null}
        {q.dropoffAddress ? <Row label="Drop-off" value={q.dropoffAddress} /> : null}
        <Row label="Email" value={q.customer.email} />
        {q.customer.phone ? <Row label="Phone" value={q.customer.phone} /> : null}
        <Row label="Received" value={dates.moment(q.createdAt)} muted />
      </View>
    </View>
  );
}

function Badge({ label, tone, bare }: { label: string; tone: BadgeColors; bare?: boolean }) {
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }, bare && styles.badgeBare]}>
      <Text style={[styles.badgeText, { color: tone.fg }]}>{label}</Text>
    </View>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, muted && styles.rowValueMuted]}>{value}</Text>
    </View>
  );
}

// sizes follow .req-card and .badge in frontend/css/forms.css
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 16,
  },
  head: {
    flexDirection: "row",
    gap: 10,
  },
  photo: {
    width: 60,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
  },
  who: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 17,
    marginBottom: 3,
  },
  ref: {
    color: colors.muted,
    fontFamily: fonts.bold,
    fontSize: 11.5,
    letterSpacing: 0.5,
  },
  vehicle: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 13.5,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  badge: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeBare: {
    paddingHorizontal: 0,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  rows: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  rowLabel: {
    width: 96,
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  rowValue: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 13.5,
  },
  rowValueMuted: {
    color: colors.muted,
  },
});
