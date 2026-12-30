import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";
import type { TextInputInstance } from "react-native";

import { api } from "@/api/client";
import { Button, Field, Notice } from "@/components/form";
import { FormScreen } from "@/components/form-screen";
import { colors, fonts } from "@/constants/theme";
import { leaveNotice, useQuote } from "@/quotes/lookups";
import { owesBalance } from "@/quotes/quote";

// the same checks as the web's driver form and the backend's validate.email
const EMAIL_SHAPE = /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/;
const EMAIL_TYPO = /\.(con|cmo|ocm|vom|xom|comm)$/i;

// wording, limits and rules follow the web card's Driver section and PATCH /api/quotes/:id/driver
export default function DriverDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { quote, error: loadError } = useQuote(id);
  const phoneRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [withEmail, setWithEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [emailHint, setEmailHint] = useState<string | undefined>();
  const [vehicle, setVehicle] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const looked = useRef(false);
  const filled = useRef(false);
  const sentBefore = !!quote?.driver?.sentAt;

  // starts from what was last sent, as the web form does
  useEffect(() => {
    if (!quote || filled.current) return;
    filled.current = true;
    const d = quote.driver || {};
    setName(d.name ?? "");
    setPhone(d.phone ?? "");
    setEmail(d.email ?? "");
    setWithEmail(!!d.email);
    setVehicle(d.vehicle ?? "");
    setNote(d.note ?? "");
  }, [quote]);

  // the first time the email is switched on, offer the vehicle's email from the fleet sheet
  async function toggleEmail(on: boolean) {
    setWithEmail(on);
    setError(null);
    if (!on || email.trim() || looked.current) return;
    looked.current = true;
    setEmailHint("Looking in the fleet sheet…");
    try {
      const res = await api<{ email: string | null }>(`/api/quotes/${id}/driver-email`);
      if (res.email) setEmail((current) => current.trim() || res.email || "");
      setEmailHint(res.email ? "From the fleet sheet." : "No email in the fleet sheet for this vehicle. Type it in.");
      if (!res.email) emailRef.current?.focus();
    } catch (err) {
      setEmailHint(err instanceof Error ? err.message : undefined);
      emailRef.current?.focus();
    }
  }

  function check() {
    const driverEmail = withEmail ? email.trim() : "";
    if (!name.trim() || !phone.trim()) return "Enter the driver's name and phone.";
    if (withEmail && !driverEmail) return "Enter the driver's email, or switch off Include the driver's email.";
    if (driverEmail && EMAIL_TYPO.test(driverEmail)) return "Check the driver's email: did you mean .com?";
    if (driverEmail && !EMAIL_SHAPE.test(driverEmail)) return "Enter a valid email for the driver.";
    return null;
  }

  function confirmAndSend() {
    const problem = check();
    if (problem) {
      setError(problem);
      return;
    }
    if (!quote) return;
    const driver = {
      name: name.trim(),
      phone: phone.trim(),
      email: withEmail ? email.trim() : "",
      vehicle: vehicle.trim(),
      note: note.trim(),
    };
    const summary = [
      `Driver: ${driver.name}`,
      `Phone: ${driver.phone}`,
      driver.email ? `Email: ${driver.email}` : "",
      driver.vehicle ? `Vehicle details: ${driver.vehicle}` : "",
      driver.note ? `Note: ${driver.note}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    Alert.alert(
      "Send the driver's details?",
      `${quote.customer.email} will be emailed the driver's details${
        owesBalance(quote) ? ", with a reminder that the balance is due on or before pick-up and a link to pay it" : ""
      }.\n\n${summary}`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send to customer", onPress: () => send(driver) },
      ],
    );
  }

  async function send(driver: { name: string; phone: string; email: string; vehicle: string; note: string }) {
    setError(null);
    setSending(true);
    try {
      await api(`/api/quotes/${id}/driver`, {
        method: "PATCH",
        body: {
          ...driver,
          email: driver.email || undefined,
          vehicle: driver.vehicle || undefined,
          note: driver.note || undefined,
        },
      });
      leaveNotice(id, "Sent. The customer has the driver's details.");
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the driver's details");
      setSending(false);
    }
  }

  const clear = () => setError(null);

  return (
    <FormScreen>
      {loadError ? <Notice tone="error" text={loadError} /> : null}

      <Field
        label="Driver name"
        value={name}
        onChangeText={(t) => {
          setName(t);
          clear();
        }}
        maxLength={120}
        autoCapitalize="words"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />
      <Field
        ref={phoneRef}
        label="Driver phone"
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          clear();
        }}
        maxLength={40}
        keyboardType="phone-pad"
        autoComplete="tel"
      />

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Include the driver's email</Text>
        <Switch
          value={withEmail}
          onValueChange={toggleEmail}
          trackColor={{ false: colors.border, true: "rgba(245,166,35,0.5)" }}
          thumbColor={withEmail ? colors.accent : colors.muted}
        />
      </View>
      {withEmail ? (
        <Field
          ref={emailRef}
          label="Driver email"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            clear();
          }}
          hint={emailHint}
          maxLength={254}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      ) : null}

      <Field
        label="Vehicle details"
        hint="Optional, e.g. colour and plate"
        value={vehicle}
        onChangeText={(t) => {
          setVehicle(t);
          clear();
        }}
        maxLength={120}
      />
      <Field
        label="Note"
        hint="Optional"
        value={note}
        onChangeText={(t) => {
          setNote(t);
          clear();
        }}
        maxLength={500}
        multiline
        style={styles.note}
      />

      {error ? <Notice tone="error" text={error} /> : null}
      <Button
        variant="main"
        label={sentBefore ? "Send updated details" : "Send to customer"}
        busyLabel="Sending…"
        busy={sending}
        onPress={confirmAndSend}
        disabled={!quote}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18,
  },
  switchLabel: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  note: {
    minHeight: 90,
  },
});
