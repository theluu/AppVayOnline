import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, View } from 'react-native';

import { useCancelContract, useContract } from '@/features/contracts/api';
import { useSigning } from '@/features/contracts/signing';
import { showError } from '@/lib/errors';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, space } from '@/theme';
import {
  Button, Checkbox, InfoCard, InfoField, InfoPair, NoticeBox, Screen, StatusRow,
} from '@/ui';
import { Text } from '@/ui/typography';

export default function ContractDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: c, isLoading } = useContract(id);
  const cancel = useCancelContract(id);
  const [consentOpen, setConsentOpen] = useState(false);
  const [consent, setConsent] = useState([false, false, false]);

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
    setConsentOpen(false);
    useSigning.getState().reset();
    useSigning.getState().set({ contractId: c.id });
    router.push('/contracts/sign-face');
  };

  return (
    <Screen
      back
      title={c.code}
      bg={colors.bg}
      contentStyle={{ padding: 0, paddingBottom: space.lg }}
      footer={
        unsigned ? (
          <View style={styles.actions}>
            <Button style={{ flex: 1 }} variant="outline" title={t('contracts.reject')} loading={cancel.isPending} onPress={askCancel} />
            <Button style={{ flex: 1 }} title={t('contracts.sign')} onPress={() => { setConsent([false, false, false]); setConsentOpen(true); }} />
          </View>
        ) : undefined
      }>
      <StatusRow label={t('loans.status')} status={c.status} statusLabel={t(`status.${c.status}`)} />
      {unsigned && (
        <View style={styles.noticeWrap}>
          <NoticeBox tone="warning" body={t('contracts.checkWarning')} />
        </View>
      )}
      {c.status === 'PENDING_APPROVAL' && (
        <View style={styles.noticeWrap}>
          <Text style={styles.noticeHeading}>{t('contracts.notice')}</Text>
          <NoticeBox tone="info" title={t('contracts.pendingTitle')} body={t('contracts.pendingBody')} />
        </View>
      )}
      {c.status === 'CANCELLED' && (
        <View style={styles.noticeWrap}>
          <NoticeBox tone="neutral" title={t('contracts.cancelledTitle')} />
        </View>
      )}

      <InfoCard title={t('contracts.info')}>
        <InfoField label={t('contracts.code')} value={c.code} />
        <InfoField label={t('contracts.product')} value={c.product_name} />
        <InfoField label={t('contracts.amount')} value={formatVnd(c.amount)} />
        <InfoPair>
          <InfoField half label={t('contracts.created')} value={formatDate(c.created_at.slice(0, 10))} />
          <InfoField half label={t('contracts.term')} value={`${c.term_months} ${t('common.month')}`} />
        </InfoPair>
        <InfoField label={t('contracts.payDay')} value={String(c.payment_day)} />
      </InfoCard>

      <InfoCard title={t('loans.disbursement')}>
        <View style={styles.inner}>
          <Text style={styles.innerText}>{t('contracts.disbursementBody')}</Text>
          <Text style={[styles.innerText, { fontWeight: '600' }]}>{c.bank_name} – {c.account_number}</Text>
        </View>
      </InfoCard>

      <InfoCard title={t('contracts.preview')}>
        <Pressable onPress={() => router.push({ pathname: '/contracts/preview', params: { id: c.id } })}>
          <Text style={styles.link}>→ {t('contracts.preview')}</Text>
        </Pressable>
      </InfoCard>

      <InfoCard title={t('contracts.schedule')}>
        {c.schedule.map((i) => (
          <View key={i.seq} style={styles.inst}>
            <Text style={styles.seq}>{t('loans.period', { n: i.seq })}</Text>
            <Text style={styles.date}>{formatDate(i.due_date)}</Text>
            <Text style={styles.amt}>{formatVnd(i.amount)}</Text>
          </View>
        ))}
      </InfoCard>

      <Modal transparent visible={consentOpen} animationType="fade" onRequestClose={() => setConsentOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>{t('contracts.consentTitle', { code: c.code })}</Text>
            {[t('contracts.consent1'), t('contracts.consent2'), t('contracts.consent3', { amount: formatVnd(c.amount) })].map(
              (label, i) => (
                <Checkbox key={i} checked={consent[i]} onChange={(v) => setConsent((s) => s.map((x, k) => (k === i ? v : x)))}>
                  {label}
                </Checkbox>
              ),
            )}
            <View style={[styles.actions, { marginTop: space.sm }]}>
              <Button style={{ flex: 1 }} variant="outline" title={t('common.back')} onPress={() => setConsentOpen(false)} />
              <Button style={{ flex: 1 }} title={t('contracts.sign')} disabled={!consent.every(Boolean)} onPress={sign} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: space.md },
  noticeWrap: { backgroundColor: colors.white, padding: space.lg, paddingTop: space.md },
  noticeHeading: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.md },
  inner: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: space.lg, gap: 6 },
  innerText: { fontSize: font.body, color: colors.text, lineHeight: 24 },
  link: { fontSize: font.body, fontWeight: '700', color: colors.text },
  inst: {
    flexDirection: 'row', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  seq: { flex: 1, color: colors.text },
  date: { flex: 1, color: colors.textMuted, textAlign: 'center' },
  amt: { flex: 1, color: colors.text, textAlign: 'right', fontWeight: '600' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: space.lg },
  dialog: { backgroundColor: colors.white, borderRadius: 12, padding: space.lg },
  dialogTitle: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.lg },
});
