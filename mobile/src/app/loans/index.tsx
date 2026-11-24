import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { useLoans } from '@/features/loans/api';
import { dueState } from '@/features/loans/dates';
import { formatDate } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { Muted, Screen, StatusBadge } from '@/ui';
import { Text } from '@/ui/typography';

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
        renderItem={({ item }) => {
          const due = item.status === 'ACTIVE' ? dueState(item.next_due?.due_date, new Date()) : null;
          return (
            <Pressable style={styles.card} onPress={() => router.push({ pathname: '/loans/[id]', params: { id: item.id } })}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.date}>{formatDate((item.approved_at ?? item.created_at).slice(0, 10))}</Text>
              <View style={styles.badges}>
                <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
                {due && (
                  <StatusBadge
                    status={due.kind === 'OVERDUE' ? 'OVERDUE' : 'DUE_SOON'}
                    label={due.kind === 'OVERDUE' ? t('loans.overdue', { n: due.days }) : t('loans.dueSoonBadge')}
                  />
                )}
              </View>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg, marginBottom: space.md, gap: 6 },
  code: { fontSize: 17, color: colors.text },
  date: { fontSize: font.body, color: colors.textMuted, marginBottom: 4 },
  badges: { flexDirection: 'row', gap: space.sm },
});
