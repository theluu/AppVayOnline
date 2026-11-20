import { type ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius } from '@/theme';

type Props = {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  secure?: boolean;
  autoFocus?: boolean;
  error?: boolean;
  testID?: string;
};

/** Ô nhập OTP / PIN gồm `length` ô số. */
export function CodeInput({ value, onChange, length = 6, secure, autoFocus = true, error, testID }: Props) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const ch = value[i];
        const active = i === value.length;
        return (
          <View key={i} style={[styles.cell, active && styles.active, error && styles.error]}>
            {secure ? (
              ch ? <View style={styles.dot} /> : null
            ) : (
              <Text style={styles.text}>{ch ?? ''}</Text>
            )}
          </View>
        );
      })}
      <TextInput
        testID={testID}
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        maxLength={length}
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  cell: {
    flex: 1,
    aspectRatio: 0.9,
    maxWidth: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  active: { borderColor: colors.primary },
  error: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  text: { fontSize: 22, fontWeight: '600', color: colors.text },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.text },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
