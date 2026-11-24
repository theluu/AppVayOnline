import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { useLoan, useSchedule } from '@/features/loans/api';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, space } from '@/theme';
import { Button, Card, Field, Notice, Screen, StatusBadge } from '@/ui';

type Tab = 'general' | 'schedule';

export default function LoanDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>('general');
  const { data: l, isLoading } = useLoan(id);
  const schedule = useSchedule(id);

  if (isLoading || !l) {
    return (
      <Screen back title={t('loans.info')}>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  const payable = l.status === 'ACTIVE' && !!l.next_due;
  return (
    <Screen
      back
      title={l.code}
      bg={colors.bg}
      footer={
        payable ? (
          <Button title={t('loans.payNow')} onPress={() => router.push({ pathname: '/loans/payment-info', params: { id } })} />
        ) : undefined
      }>
      <View style={styles.tabs}>
        {(['general', 'schedule'] as const).map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabOn]}>
            <Text style={[styles.tabText, tab === k && styles.tabTextOn]}>{t(`loans.${k}`)}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'general' ? (
        <>
          {l.due_soon_notice && (
            <Notice>
              <Text style={styles.noticeTitle}>{t('loans.dueSoon')}</Text>
              <Text style={styles.noticeBody}>{t('loans.dueSoonBody', { date: formatDate(l.due_soon_notice.due_date) })}</Text>
            </Notice>
          )}
          <Card>
            <View style={styles.row}>
              <Text style={styles.h}>{t('loans.status')}</Text>
              <StatusBadge status={l.status} label={t(`status.${l.status}`)} />
            </View>
            <Field label={t('loans.remaining')} value={formatVnd(l.remaining_principal)} />
            {l.next_due && (
              <Field
                label={t('loans.nextDue')}
                value={`${t('loans.period', { n: l.next_due.seq })} · ${formatDate(l.next_due.due_date)} · ${formatVnd(l.next_due.amount)}`}
              />
            )}
          </Card>
          <Card>
            <Text style={[styles.h, { marginBottom: space.md }]}>{t('loans.info')}</Text>
            <Field label={t('contracts.product')} value={l.product_name} />
            <Field label={t('contracts.amount')} value={formatVnd(l.amount)} />
            <Field label={t('contracts.term')} value={`${l.term_months} ${t('common.months')}`} />
            <Field label={t('contracts.payDay')} value={String(l.payment_day)} />
            <Field label={t('loans.disbursement')} value={`${l.bank_name} – ${l.account_number}`} />
            <Field label={t('loans.guide')} value={t('loans.disbursementBody')} />
          </Card>
        </>
      ) : (
        <Card>
          {schedule.isLoading && <ActivityIndicator color={colors.primary} />}
          {schedule.data?.map((i) => (
            <View key={i.seq} style={styles.inst}>
              <View style={{ flex: 1 }}>
                <Text style={styles.seq}>{t('loans.period', { n: i.seq })}</Text>
                <Text style={styles.muted}>{formatDate(i.due_date)}</Text>
                <Text style={styles.muted}>
                  {t('loans.principal')} {formatVnd(i.principal)} · {t('loans.interest')} {formatVnd(i.interest)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={styles.amt}>{formatVnd(i.amount)}</Text>
                {i.status && <StatusBadge status={i.status} label={t(`status.${i.status}`)} />}
              </View>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: 10, padding: 4, marginBottom: space.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  tabOn: { backgroundColor: colors.primary },
  tabText: { color: colors.textMuted, fontWeight: '600' },
  tabTextOn: { color: colors.white },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  h: { fontSize: font.body, fontWeight: '700', color: colors.text },
  noticeTitle: { fontWeight: '700', color: colors.warning, marginBottom: 4 },
  noticeBody: { color: colors.text, fontSize: font.small },
  inst: {
    flexDirection: 'row', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  seq: { color: colors.text, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: font.tiny, marginTop: 2 },
  amt: { color: colors.text, fontWeight: '700' },
});
