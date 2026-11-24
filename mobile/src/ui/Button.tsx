import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { Text } from './typography';

import { colors, font, radius } from '@/theme';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'link';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  testID?: string;
};

export function Button({ title, onPress, variant = 'primary', disabled, loading, style, testID }: Props) {
  const off = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        variant === 'primary' && off && { backgroundColor: colors.primaryDisabled },
        pressed && !off && { opacity: 0.85 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.white : colors.primary} />
      ) : (
        <Text style={[styles.text, variant === 'primary' ? styles.textPrimary : styles.textOther]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.bg },
  outline: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  link: { backgroundColor: 'transparent', height: 40 },
  text: { fontSize: font.body, fontWeight: '600' },
  textPrimary: { color: colors.white },
  textOther: { color: colors.text },
});
