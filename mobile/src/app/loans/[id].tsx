import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useLoan, useSchedule } from '@/features/loans/api';
import { dueState } from '@/features/loans/dates';
import { DueNotice } from '@/features/loans/DueNotice';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, space } from '@/theme';
import { InfoCard, InfoField, InfoPair, Screen, StatusBadge, StatusRow, UnderlineTabs } from '@/ui';
import { Text } from '@/ui/typography';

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

  const due = l.status === 'ACTIVE' && l.next_due ? dueState(l.next_due.due_date, new Date()) : null;
  const pay = () => router.push({ pathname: '/loans/payment-info', params: { id } });
  const rows = [...(schedule.data ?? [])].sort((a, b) => b.seq - a.seq);

  return (
    <Screen back title={l.code} bg={colors.bg} contentStyle={{ padding: 0, paddingBottom: space.lg }}>
      <StatusRow label={t('loans.status')} status={l.status} statusLabel={t(`status.${l.status}`)} />
      <UnderlineTabs
        tabs={[
          { key: 'general', label: t('loans.general') },
          { key: 'schedule', label: t('loans.schedule'), dot: !!due },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'general' ? (
        <>
          {due && l.next_due && (
            <View style={styles.noticeWrap}>
              <Text style={styles.noticeHeading}>{t('loans.notice')}</Text>
              <DueNotice state={due} dueDate={l.next_due.due_date} onPay={pay} />
            </View>
          )}
          <InfoCard title={t('loans.info')}>
            <InfoField label={t('contracts.code')} value={l.code} />
            <InfoField label={t('contracts.product')} value={l.product_name} />
            <InfoField label={t('contracts.amount')} value={formatVnd(l.amount)} />
            <InfoPair>
              <InfoField half label={t('contracts.created')} value={formatDate(l.created_at.slice(0, 10))} />
              <InfoField half label={t('contracts.term')} value={`${l.term_months} ${t('common.month')}`} />
            </InfoPair>
            <InfoPair>
              <InfoField half label={t('loans.remaining')} value={formatVnd(l.remaining_principal)} />
              <InfoField half label={t('contracts.payDay')} value={String(l.payment_day)} />
            </InfoPair>
          </InfoCard>
          <InfoCard title={t('loans.disbursement')}>
            <View style={styles.inner}>
              <Text style={styles.innerText}>{t('loans.disbursementBody')}</Text>
              {l.status === 'ACTIVE' && (
                <Pressable onPress={pay} hitSlop={8}>
                  <Text style={styles.link}>→ {t('loans.guide')}</Text>
                </Pressable>
              )}
            </View>
          </InfoCard>
        </>
      ) : (
        <View style={{ backgroundColor: colors.white }}>
          <View style={[styles.tr, styles.th]}>
            <Text style={[styles.cSeq, styles.thText]}>#</Text>
            <Text style={[styles.cDate, styles.thText]}>{t('loans.colDue')}</Text>
            <Text style={[styles.cAmt, styles.thText]}>{t('loans.colAmount')}</Text>
            <Text style={[styles.cStatus, styles.thText]}>{t('loans.colStatus')}</Text>
          </View>
          {schedule.isLoading && <ActivityIndicator color={colors.primary} style={{ margin: space.lg }} />}
          {rows.map((i) => {
            const paid = i.status === 'PAID';
            const muted = paid && { color: colors.textMuted };
            return (
              <View key={i.seq} style={styles.tr}>
                <Text style={[styles.cSeq, styles.td, muted]}>{String(i.seq).padStart(2, '0')}</Text>
                <Text style={[styles.cDate, styles.td, muted]}>{formatDate(i.due_date)}</Text>
                <Text style={[styles.cAmt, styles.td, muted]}>{formatVnd(i.amount)}</Text>
                <View style={styles.cStatus}>
                  {paid ? (
                    <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                  ) : i.status === 'OVERDUE' || i.status === 'DUE_SOON' ? (
                    <StatusBadge status={i.status} label={t(`status.${i.status}`)} />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  noticeWrap: { backgroundColor: colors.white, padding: space.lg },
  noticeHeading: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.md },
  inner: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: space.lg, gap: space.sm },
  innerText: { fontSize: font.body, color: colors.text, lineHeight: 24 },
  link: { fontSize: font.body, fontWeight: '700', color: colors.text },
  tr: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, minHeight: 58,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  th: { minHeight: 40 },
  thText: { fontSize: font.tiny, color: colors.text, fontWeight: '500' },
  td: { fontSize: font.body, color: colors.text },
  cSeq: { width: 32 },
  cDate: { flex: 1.1 },
  cAmt: { flex: 1.2 },
  cStatus: { flex: 1, alignItems: 'center' },
});
