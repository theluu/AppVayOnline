import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, ToastAndroid, View } from 'react-native';
import { Text } from '@/ui/typography';

import { usePaymentInfo } from '@/features/loans/api';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, space } from '@/theme';
import { Card, Muted, Screen } from '@/ui';

function Row({ label, value, copyable }: { label: string; value: string; copyable?: boolean }) {
  const { t } = useTranslation();
  const copy = async () => {
    await Clipboard.setStringAsync(value);
    if (Platform.OS === 'android') ToastAndroid.show(t('loans.copied'), ToastAndroid.SHORT);
    else Alert.alert(t('loans.copied'));
  };
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {copyable && (
        <Pressable accessibilityLabel={`copy-${label}`} onPress={copy} hitSlop={10}>
          <Ionicons name="copy-outline" size={20} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

export default function PaymentInfoScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, isLoading } = usePaymentInfo(id);

  return (
    <Screen back title={t('loans.payInfo')} bg={colors.bg}>
      {isLoading || !p ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <Muted style={{ marginBottom: space.md }}>{t('loans.disbursementBody')}</Muted>
          <Card>
            <Row label={t('loans.payBank')} value={p.bank_name} />
            <Row label={t('loans.payAccount')} value={p.account_number} copyable />
            <Row label={t('loans.payName')} value={p.account_name} />
            <Row label={t('loans.payContent')} value={p.transfer_content} copyable />
            <Row label={t('loans.payAmount')} value={formatVnd(p.amount)} />
            {p.due_date && <Row label={t('loans.payDue')} value={formatDate(p.due_date)} />}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: { fontSize: font.tiny, color: colors.textMuted },
  value: { fontSize: font.body, color: colors.text, fontWeight: '600', marginTop: 2 },
});
