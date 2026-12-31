import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";

import { api } from "@/api/client";
import { Button } from "@/components/form";
import { colors, fonts, radius } from "@/constants/theme";
import { useAdminDates } from "@/quotes/lookups";

// one entry of GET /api/quotes/reminders: a paid trip within 3 days whose customer has no driver details
type Reminder = {
  id: string;
  name: string;
  reservationNumber?: string;
  vehicle?: string;
  date: string;
  pickupTime: string;
};

// the web's sign-in pop-up; this mounts once per sign-in or app start, so it is checked once each time
export function DriverReminders() {
  const dates = useAdminDates();
  const [items, setItems] = useState<Reminder[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api<{ driverDetails?: Reminder[] }>("/api/quotes/reminders")
      .then((r) => {
        if (r.driverDetails?.length) {
          setItems(r.driverDetails);
          setOpen(true);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Reminders</Text>
          <Text style={styles.heading}>Send driver details</Text>
          <Text style={styles.lede}>
            {`${items.length === 1 ? "This trip is" : "These trips are"} within 3 days, and the customer hasn't been sent their driver's details yet.`}
          </Text>

          <ScrollView style={styles.list}>
            {items.map((r) => (
              <View key={r.id} style={styles.item}>
                <Text style={styles.name}>
                  {r.name}
                  {r.reservationNumber ? <Text style={styles.ref}>{`  ${r.reservationNumber}`}</Text> : null}
                </Text>
                <Text style={styles.when}>{`${dates.when(r)}${r.vehicle ? ` · ${r.vehicle}` : ""}`}</Text>
                <View style={styles.go}>
                  <Button
                    variant="main"
                    label="Go to booking"
                    onPress={() => {
                      setOpen(false);
                      router.push(`/request/${r.id}`);
                    }}
                  />
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.later}>
            <Button label="Remind me later" onPress={() => setOpen(false)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// sizes follow .modal and .rem-* in frontend/css/forms.css
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  sheet: {
    maxHeight: "85%",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 20,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 18,
    marginBottom: 8,
  },
  heading: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 15,
    marginBottom: 4,
  },
  lede: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  list: {
    flexGrow: 0,
  },
  item: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  ref: {
    color: colors.muted,
    fontFamily: fonts.bold,
    fontSize: 11.5,
    letterSpacing: 0.5,
  },
  when: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    marginTop: 3,
  },
  go: {
    marginTop: 10,
  },
  later: {
    marginTop: 12,
  },
});
