import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, ToastAndroid, View } from 'react-native';

import { usePaymentInfo } from '@/features/loans/api';
import { dueState } from '@/features/loans/dates';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { InfoField, Screen, StatusBadge } from '@/ui';
import { Text } from '@/ui/typography';

function CopyButton({ value }: { value: string }) {
  const { t } = useTranslation();
  const copy = async () => {
    await Clipboard.setStringAsync(value);
    if (Platform.OS === 'android') ToastAndroid.show(t('loans.copied'), ToastAndroid.SHORT);
    else Alert.alert(t('loans.copied'));
  };
  return (
    <Pressable accessibilityLabel={`copy-${value}`} onPress={copy} hitSlop={10}>
      <Ionicons name="copy-outline" size={20} color={colors.text} />
    </Pressable>
  );
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function PaymentInfoScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, isLoading } = usePaymentInfo(id);

  if (isLoading || !p) {
    return (
      <Screen back title={t('loans.payTitle')}>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }
  const due = dueState(p.due_date, new Date());

  return (
    <Screen back title={t('loans.payTitle')} bg={colors.bg} contentStyle={{ padding: 0, paddingBottom: space.lg }}>
      <View style={styles.summary}>
        <Text style={styles.h}>{t('loans.payInfoTitle')}</Text>
        {p.due_date && (
          <SummaryRow label={t('loans.payDue')}>
            <Text style={styles.sumValue}>{formatDate(p.due_date)}</Text>
          </SummaryRow>
        )}
        <SummaryRow label={t('loans.payAmount')}>
          <Text style={styles.sumValue}>{formatVnd(p.amount)}</Text>
        </SummaryRow>
        {due && (
          <SummaryRow label={t('loans.status')}>
            <View style={styles.statusVal}>
              <StatusBadge status={due.kind === 'OVERDUE' ? 'OVERDUE' : 'DUE_SOON'} label={t(`status.${due.kind === 'OVERDUE' ? 'OVERDUE' : 'DUE_SOON'}`)} />
              {due.kind === 'OVERDUE' && <Text style={styles.days}>{t('loans.days', { n: due.days })}</Text>}
            </View>
          </SummaryRow>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.h}>{t('loans.guide')}</Text>
        <Text style={styles.muted}>{t('loans.guideBody')}</Text>
        <View style={styles.contentBox}>
          <Text style={[styles.sumValue, { flex: 1 }]}>{p.transfer_content}</Text>
          <CopyButton value={p.transfer_content} />
        </View>
        <Text style={[styles.h, { marginTop: space.lg }]}>{t('loans.transferTo')}</Text>
        <InfoField label={t('loans.payBank')} value={p.bank_name} />
        <View style={styles.copyRow}>
          <View style={{ flex: 1 }}>
            <InfoField label={t('loans.payAccount')} value={p.account_number} />
          </View>
          <CopyButton value={p.account_number} />
        </View>
        <InfoField label={t('loans.payName')} value={p.account_name} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { backgroundColor: colors.white, padding: space.lg, gap: 10 },
  h: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: space.sm },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sumLabel: { fontSize: 15, color: colors.textMuted },
  sumValue: { fontSize: 15, color: colors.text },
  statusVal: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  days: { fontSize: font.tiny, color: colors.text },
  card: { backgroundColor: colors.white, borderRadius: radius.md, margin: space.lg, padding: space.lg },
  muted: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginBottom: space.md },
  contentBox: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: space.md, paddingVertical: 12,
  },
  copyRow: { flexDirection: 'row', alignItems: 'center' },
});
