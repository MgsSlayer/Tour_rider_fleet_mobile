import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { colors, fonts } from "@/constants/theme";
import { FILTERS, type Stage } from "@/quotes/quote";

type Props = { value: Stage | ""; onChange: (value: Stage | "") => void };

// the web's status dropdown as a row of chips, which a thumb can reach and scan faster
export function StatusFilter({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bar}
      contentContainerStyle={styles.row}
    >
      {FILTERS.map((f) => {
        const active = f.value === value;
        return (
          <Pressable
            key={f.label}
            onPress={() => onChange(f.value)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexGrow: 0,
  },
  row: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  chipTextActive: {
    color: "#000000",
  },
});
