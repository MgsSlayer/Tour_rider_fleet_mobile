import type { ReactElement, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/constants/theme";
import type { Tone } from "@/quotes/payment";

const TONE_COLORS: Record<Tone, string> = { plain: colors.muted, good: "#7ee29b", due: "#8ab8ff" };

// one part of the request: a box headed by one word, with its state on the right, as .sec on the web
export function Section({
  title,
  state,
  tone = "plain",
  children,
}: {
  title: string;
  state?: string;
  tone?: Tone;
  children?: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={[styles.head, !children && styles.headAlone]}>
        <Text style={styles.title}>{title}</Text>
        {state ? <Text style={[styles.state, { color: TONE_COLORS[tone] }]}>{state}</Text> : null}
      </View>
      {children}
    </View>
  );
}

// a label on the left and its value on the right, wrapping rather than cutting off; nothing when there is no value
export function row(label: string, value?: string | number | null, key = label): ReactElement | null {
  if (value === undefined || value === null || value === "") return null;
  return (
    <View key={key} style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

// the rows that have a value; nothing at all when none do, so no empty divider shows
export function Rows({ items, divided }: { items: (ReactElement | null | false)[]; divided?: boolean }) {
  const shown = items.filter(Boolean);
  if (!shown.length) return null;
  return <View style={[styles.rows, divided && styles.rowsDivided]}>{shown}</View>;
}

// the quote's money lines, then the total in bold, as .bd-summary on the web
export function Summary({ rows, total }: { rows: [string, string][]; total?: [string, string] }) {
  return (
    <View>
      {rows.map(([label, amount], i) => (
        <View key={`${label}-${i}`} style={styles.sumRow}>
          <Text style={styles.sumLabel}>{label}</Text>
          <Text style={styles.sumAmount}>{amount}</Text>
        </View>
      ))}
      {total ? (
        <View style={[styles.sumRow, styles.sumTotal]}>
          <Text style={[styles.sumLabel, styles.sumTotalText]}>{total[0]}</Text>
          <Text style={[styles.sumAmount, styles.sumTotalText]}>{total[1]}</Text>
        </View>
      ) : null}
    </View>
  );
}

// sizes follow .req-card .sec and .bd-summary in frontend/css/forms.css
const styles = StyleSheet.create({
  section: {
    marginTop: 14,
    paddingTop: 14,
    paddingHorizontal: 15,
    paddingBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.inputBg,
  },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
  },
  headAlone: {
    marginBottom: 0,
  },
  title: {
    color: colors.accent,
    fontFamily: fonts.extrabold,
    fontSize: 11.5,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  state: {
    marginLeft: "auto",
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: "right",
  },
  rows: {
    gap: 8,
  },
  rowsDivided: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: "row",
    gap: 16,
  },
  label: {
    maxWidth: "45%",
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  value: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "right",
  },
  sumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 3,
  },
  sumLabel: {
    flex: 1,
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
  },
  sumAmount: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
  },
  sumTotal: {
    marginTop: 5,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sumTotalText: {
    color: colors.text,
    fontFamily: fonts.bold,
  },
});
