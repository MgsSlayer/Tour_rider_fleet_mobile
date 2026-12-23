import { Pressable, StyleSheet, Text, View } from "react-native";

import { QuoteHead } from "@/components/quote-head";
import { colors, fonts, radius } from "@/constants/theme";
import type { DateTexts } from "@/lib/dates";
import { type Quote, wantsLabel } from "@/quotes/quote";

type Props = { quote: Quote; photo?: string; dates: DateTexts; onPress: () => void };

// the head of a web dashboard card, then one row per detail so nothing is cut short
export function QuoteCard({ quote: q, photo, dates, onPress }: Props) {
  const isOpen = q.kind === "open" && !q.vehicle?.sn;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <QuoteHead quote={q} photo={photo} />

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
    </Pressable>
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

// sizes follow .req-card in frontend/css/forms.css
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 16,
  },
  cardPressed: {
    borderColor: colors.borderGold,
    backgroundColor: colors.cardPressed,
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
