import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { passwordRules } from '@/lib/validators';
import { colors } from '@/theme';

import { Text } from './typography';

/** Checklist under the password field (design: "Sign Up : Password"). */
export function PasswordRules({ value }: { value: string }) {
  const { t } = useTranslation();
  const r = passwordRules(value);
  const rows = [
    [r.length, t('password.ruleLength')],
    [r.letter, t('password.ruleLetter')],
    [r.digit, t('password.ruleDigit')],
  ] as const;
  return (
    <View style={styles.box}>
      {rows.map(([ok, label]) => (
        <View key={label} style={styles.row}>
          {ok ? (
            <Ionicons name="checkmark" size={14} color={colors.success} />
          ) : (
            <View style={styles.circle} />
          )}
          <Text style={styles.text}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: -14, marginBottom: 12, paddingTop: 14, paddingBottom: 10, paddingHorizontal: 16,
    borderWidth: 1, borderTopWidth: 0, borderColor: colors.border, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    gap: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: colors.textMuted, marginHorizontal: 2 },
  text: { fontSize: 12, color: colors.textMuted },
});
