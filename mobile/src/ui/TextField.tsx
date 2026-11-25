import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, type TextInputProps, View } from 'react-native';
import { Text, TextInput } from './typography';

import { colors, font, radius } from '@/theme';

type Props = TextInputProps & {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  secure?: boolean;
  right?: React.ReactNode;
  /** Green "accepted" state from the design (e.g. a phone number that passes validation). */
  valid?: boolean;
};

export function TextField({ label, icon, error, secure, right, valid, value, style, ...rest }: Props) {
  const [hidden, setHidden] = useState(!!secure);
  const [focused, setFocused] = useState(false);
  const showLabel = focused || !!value;
  return (
    <View style={styles.wrap}>
      <View style={[styles.box, focused && styles.focused, !!valid && !error && styles.valid, !!error && styles.errorBox]}>
        {icon && <Ionicons name={icon} size={22} color={colors.textMuted} style={styles.icon} />}
        <View style={styles.inner}>
          {showLabel && (
            <Text style={[styles.label, focused && { color: colors.info }, !!valid && !error && { color: colors.success }]}>
              {label}
            </Text>
          )}
          <TextInput
            {...rest}
            value={value}
            placeholder={showLabel ? undefined : label}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={hidden}
            onFocus={(e) => {
              setFocused(true);
              rest.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              rest.onBlur?.(e);
            }}
            style={[styles.input, style]}
          />
        </View>
        {secure && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10} accessibilityLabel="toggle-secure">
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors.textMuted} />
          </Pressable>
        )}
        {right}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  box: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm + 2,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  focused: { borderColor: colors.info },
  valid: { borderColor: colors.success },
  errorBox: { borderColor: colors.primary },
  icon: { marginRight: 12 },
  inner: { flex: 1, justifyContent: 'center', paddingVertical: 6 },
  label: { fontSize: font.tiny, color: colors.textMuted },
  input: { fontSize: font.body, color: colors.text, paddingVertical: 4 },
  error: { color: colors.primary, fontSize: font.tiny, marginTop: 4, marginLeft: 4 },
});
