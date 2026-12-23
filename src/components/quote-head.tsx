import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/constants/theme";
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
} from "@/quotes/quote";

// the head of a web dashboard card: vehicle photo, customer, vehicle and status badges
export function QuoteHead({ quote: q, photo }: { quote: Quote; photo?: string }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const stage = stageOf(q);
  const vehicle = q.kind === "open" && !q.vehicle?.sn ? "Open request" : q.vehicle?.name || q.vehicle?.type || "Vehicle";

  return (
    <View>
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

// sizes follow .req-head and .badge in frontend/css/forms.css
const styles = StyleSheet.create({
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
});
