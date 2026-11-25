import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { colors, font } from '@/theme';

export function Steps({ step }: { step: 1 | 2 }) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Text style={[styles.s, step === 1 && styles.on]}>{t('loan.step1')}</Text>
      <Text style={styles.arrow}>→</Text>
      <Text style={[styles.s, step === 2 && styles.on]}>{t('loan.step2')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  s: { fontSize: font.small, color: colors.textMuted },
  on: { color: colors.text, fontWeight: '600' },
  arrow: { color: colors.textMuted },
});
