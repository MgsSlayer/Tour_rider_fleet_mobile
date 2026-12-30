import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";

import { api } from "@/api/client";
import { Button, Field, Notice } from "@/components/form";
import { FormScreen } from "@/components/form-screen";
import { colors, fonts } from "@/constants/theme";
import { leaveNotice, useQuote } from "@/quotes/lookups";

// the same checks as the web's editCustomerEmail and the backend's validate.email
const EMAIL_SHAPE = /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/;
const EMAIL_TYPO = /\.(con|cmo|ocm|vom|xom|comm)$/i;

export default function CorrectEmail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { quote, error: loadError } = useQuote(id);
  const [email, setEmail] = useState(() => quote?.customer.email ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // a sent, unpaid quote goes out again to the new address; anything else only changes where future emails go
  const resend = quote?.status === "accepted";

  // filled in once a request that wasn't on hand arrives
  useEffect(() => {
    if (quote) setEmail((current) => current || quote.customer.email);
  }, [quote]);

  function check(value: string) {
    if (!value) return "Enter the email address.";
    if (!EMAIL_SHAPE.test(value)) return "Enter a valid email address.";
    if (EMAIL_TYPO.test(value)) return "Check the email address: did you mean .com?";
    if (value.toLowerCase() === quote?.customer.email) return "That's already the customer's email.";
    return null;
  }

  async function save() {
    const value = email.trim();
    const problem = check(value);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await api<{ email: string; resent: boolean }>(`/api/quotes/${id}/customer-email`, {
        method: "PATCH",
        body: { email: value },
      });
      leaveNotice(
        id,
        `Email changed to ${res.email}.${res.resent ? " The quote was sent to it with a new payment link." : ""}`,
      );
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the customer's email");
      setSaving(false);
    }
  }

  return (
    <FormScreen>
      {loadError ? <Notice tone="error" text={loadError} /> : null}
      {quote ? (
        <Text style={styles.intro}>
          {resend
            ? "The quote will be emailed again to the corrected address with a new payment link. The link sent to the old address will stop working."
            : "Emails from now on will go to the corrected address. Nothing is sent now."}
        </Text>
      ) : null}

      <Field
        label="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setError(null);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        maxLength={254}
        returnKeyType="done"
        onSubmitEditing={save}
      />

      {error ? <Notice tone="error" text={error} /> : null}
      <Button
        variant="main"
        label={resend ? "Save and resend quote" : "Save email"}
        busyLabel="Saving…"
        busy={saving}
        onPress={save}
        disabled={!quote}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14.5,
    lineHeight: 22,
    marginBottom: 20,
  },
});
