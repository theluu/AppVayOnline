import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { useLoans } from '@/features/loans/api';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { Muted, Screen, StatusBadge } from '@/ui';

export default function LoanList() {
  const { t } = useTranslation();
  const q = useLoans();
  return (
    <Screen back title={t('loans.title')} bg={colors.bg} scroll={false} contentStyle={{ padding: 0 }}>
      <FlatList
        data={q.data ?? []}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: space.lg, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
        ListEmptyComponent={q.isLoading ? undefined : <Muted style={{ textAlign: 'center', marginTop: 40 }}>{t('common.empty')}</Muted>}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push({ pathname: '/loans/[id]', params: { id: item.id } })}>
            <View style={styles.row}>
              <Text style={styles.code}>{item.code}</Text>
              <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
            </View>
            <Text style={styles.product}>{item.product_name}</Text>
            <View style={styles.row}>
              <Text style={styles.muted}>{t('loans.remaining')}</Text>
              <Text style={styles.amount}>{formatVnd(item.remaining_principal)}</Text>
            </View>
            {item.next_due && (
              <View style={styles.row}>
                <Text style={styles.muted}>{t('loans.nextDue')}</Text>
                <Text style={styles.text}>
                  {formatDate(item.next_due.due_date)} · {formatVnd(item.next_due.amount)}
                </Text>
              </View>
            )}
            <Text style={styles.muted}>{t('loans.paid', { n: item.paid_count, total: item.term_months })}</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, marginBottom: space.md, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: font.small, color: colors.textMuted, fontWeight: '600' },
  product: { fontSize: font.body, fontWeight: '600', color: colors.text },
  amount: { fontSize: font.body, color: colors.primary, fontWeight: '700' },
  text: { fontSize: font.small, color: colors.text },
  muted: { fontSize: font.tiny, color: colors.textMuted },
});
