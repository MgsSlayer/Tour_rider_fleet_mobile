import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";
import type { TextInputInstance } from "react-native";

import { api } from "@/api/client";
import { Button, Field, Notice } from "@/components/form";
import { FormScreen } from "@/components/form-screen";
import { colors, fonts } from "@/constants/theme";
import { leaveNotice, useQuote } from "@/quotes/lookups";

// wording and limits follow the web's "Email the customer" box and POST /api/quotes/:id/message
export default function EmailCustomer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { quote, error: loadError } = useQuote(id);
  const messageRef = useRef<TextInputInstance>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function send() {
    if (!message.trim()) {
      setError("Write your message first.");
      messageRef.current?.focus();
      return;
    }
    setError(null);
    setSending(true);
    try {
      await api(`/api/quotes/${id}/message`, {
        method: "POST",
        body: { subject: subject.trim() || undefined, message },
      });
      leaveNotice(id, `Email sent to ${quote?.customer.email ?? "the customer"}.`);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the message");
      setSending(false);
    }
  }

  return (
    <FormScreen>
      {loadError ? <Notice tone="error" text={loadError} /> : null}
      {quote ? (
        <Text style={styles.intro}>
          {`To ${quote.customer.name} (${quote.customer.email}). It goes as you write it, in the Tour Rider email layout, with the reservation number at the end.`}
        </Text>
      ) : null}

      <Field
        label="Subject"
        value={subject}
        onChangeText={(t) => {
          setSubject(t);
          setError(null);
        }}
        placeholder="A message from Tour Rider"
        maxLength={150}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => messageRef.current?.focus()}
      />
      <Field
        ref={messageRef}
        label="Message"
        value={message}
        onChangeText={(t) => {
          setMessage(t);
          setError(null);
        }}
        placeholder="Write your message. A blank line starts a new paragraph."
        maxLength={5000}
        multiline
      />

      {error ? <Notice tone="error" text={error} /> : null}
      <Button variant="main" label="Send email" busyLabel="Sending…" busy={sending} onPress={send} disabled={!quote} />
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
