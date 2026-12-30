import { forwardRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";

import { colors, fonts, radius } from "@/constants/theme";

// a labelled input like .field on the web: dark box, gold border while typing
export const Field = forwardRef<TextInputInstance, TextInputProps & { label: string; hint?: string }>(function Field(
  { label, hint, multiline, style, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        {...props}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        placeholderTextColor={colors.muted}
        selectionColor={colors.accent}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, focused && styles.inputFocused, style]}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

type ButtonProps = {
  label: string;
  onPress: () => void;
  // main is the gold call to action; plain is the outlined .act button on the web card; danger is .act-danger
  variant?: "main" | "plain" | "danger";
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = "plain", busy, busyLabel, disabled }: ButtonProps) {
  const main = variant === "main";
  const danger = variant === "danger";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        main ? styles.buttonMain : danger ? styles.buttonDanger : styles.buttonPlain,
        pressed && (main ? styles.buttonMainPressed : danger ? styles.buttonDangerPressed : styles.buttonPlainPressed),
        (disabled || busy) && styles.buttonDisabled,
      ]}
    >
      <Text style={[styles.buttonText, main && styles.buttonTextMain, danger && styles.buttonTextDanger]}>{busy && busyLabel ? busyLabel : label}</Text>
    </Pressable>
  );
}

// a red or green box with one message, as .alert-error and .alert-ok on the web
export function Notice({ text, tone }: { text: string; tone: "error" | "ok" }) {
  const ok = tone === "ok";
  return (
    <View style={[styles.notice, ok ? styles.noticeOk : styles.noticeError]}>
      <Text style={[styles.noticeText, { color: ok ? colors.okText : colors.errorText }]}>{text}</Text>
    </View>
  );
}

// sizes follow frontend/css/forms.css
const styles = StyleSheet.create({
  field: {
    marginBottom: 18,
  },
  label: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.inputBg,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 11,
    paddingHorizontal: 13,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  multiline: {
    minHeight: 180,
  },
  inputFocused: {
    borderColor: colors.accent,
  },
  hint: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12.5,
    marginTop: 5,
  },
  button: {
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  buttonMain: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  buttonMainPressed: {
    backgroundColor: colors.accentDark,
    borderColor: colors.accentDark,
  },
  buttonPlain: {
    borderColor: "#333333",
  },
  buttonPlainPressed: {
    borderColor: colors.accent,
  },
  buttonDanger: {
    borderColor: "rgba(220,53,69,0.5)",
  },
  buttonDangerPressed: {
    backgroundColor: colors.errorBg,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 14.5,
  },
  buttonTextMain: {
    color: "#000000",
  },
  buttonTextDanger: {
    color: colors.errorText,
  },
  notice: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  noticeError: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  noticeOk: {
    backgroundColor: colors.okBg,
    borderColor: colors.okBorder,
  },
  noticeText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
});
