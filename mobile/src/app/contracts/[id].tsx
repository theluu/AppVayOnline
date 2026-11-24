import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { useCancelContract, useContract } from '@/features/contracts/api';
import { useSigning } from '@/features/contracts/signing';
import { showError } from '@/lib/errors';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, space } from '@/theme';
import { Button, Card, Field, Screen, SectionTitle, StatusBadge } from '@/ui';

export default function ContractDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: c, isLoading } = useContract(id);
  const cancel = useCancelContract(id);

  if (isLoading || !c) {
    return (
      <Screen back title={t('contracts.detail')}>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  const unsigned = c.status === 'UNSIGNED';
  const askCancel = () =>
    Alert.alert(t('contracts.cancelContract'), c.code, [
      { text: t('common.close'), style: 'cancel' },
      { text: t('common.confirm'), style: 'destructive', onPress: () => cancel.mutate(undefined, { onError: showError }) },
    ]);
  const sign = () => {
    useSigning.getState().reset();
    useSigning.getState().set({ contractId: c.id });
    router.push('/contracts/sign-face');
  };

  return (
    <Screen
      back
      title={t('contracts.detail')}
      bg={colors.bg}
      footer={
        <View style={{ gap: 12 }}>
          <Button
            title={t('contracts.preview')}
            variant="outline"
            onPress={() => router.push({ pathname: '/contracts/preview', params: { id: c.id } })}
          />
          {unsigned && <Button title={t('contracts.sign')} onPress={sign} />}
          {unsigned && <Button title={t('contracts.cancelContract')} variant="link" loading={cancel.isPending} onPress={askCancel} />}
        </View>
      }>
      <Card>
        <View style={styles.row}>
          <Text style={styles.h}>{t('contracts.info')}</Text>
          <StatusBadge status={c.status} label={t(`status.${c.status}`)} />
        </View>
        <Field label={t('contracts.code')} value={c.code} />
        <Field label={t('contracts.product')} value={c.product_name} />
        <Field label={t('contracts.amount')} value={formatVnd(c.amount)} />
        <Field label={t('contracts.term')} value={`${c.term_months} ${t('common.months')}`} />
        <Field label={t('contracts.payDay')} value={String(c.payment_day)} />
        <Field label={t('contracts.created')} value={formatDate(c.created_at.slice(0, 10))} />
        <Field label={t('contracts.bank')} value={`${c.bank_name} – ${c.account_number}`} />
      </Card>
      <SectionTitle>{t('contracts.schedule').toUpperCase()}</SectionTitle>
      <Card>
        {c.schedule.map((i) => (
          <View key={i.seq} style={styles.inst}>
            <Text style={styles.seq}>{t('loans.period', { n: i.seq })}</Text>
            <Text style={styles.date}>{formatDate(i.due_date)}</Text>
            <Text style={styles.amt}>{formatVnd(i.amount)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  h: { fontSize: font.body, fontWeight: '700', color: colors.text },
  inst: {
    flexDirection: 'row', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  seq: { flex: 1, color: colors.text },
  date: { flex: 1, color: colors.textMuted, textAlign: 'center' },
  amt: { flex: 1, color: colors.text, textAlign: 'right', fontWeight: '600' },
});
