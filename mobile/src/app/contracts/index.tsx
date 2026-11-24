import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { useContracts } from '@/features/contracts/api';
import { formatDate, formatVnd } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { Muted, Screen, StatusBadge } from '@/ui';

const FILTERS = ['ALL', 'UNSIGNED', 'PENDING_APPROVAL', 'CANCELLED'] as const;

export default function ContractList() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const q = useContracts(filter === 'ALL' ? undefined : filter);
  const counts = q.data?.counts ?? {};

  return (
    <Screen back title={t('contracts.title')} bg={colors.bg} scroll={false} contentStyle={{ padding: 0 }}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {FILTERS.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.tab, filter === f && styles.tabOn]}>
              <Text style={[styles.tabText, filter === f && styles.tabTextOn]}>
                {t(`status.${f}`)} ({counts[f] ?? 0})
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={q.data?.items ?? []}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: space.lg, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
        ListEmptyComponent={q.isLoading ? undefined : <Muted style={{ textAlign: 'center', marginTop: 40 }}>{t('common.empty')}</Muted>}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push({ pathname: '/contracts/[id]', params: { id: item.id } })}>
            <View style={styles.row}>
              <Text style={styles.code}>{item.code}</Text>
              <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
            </View>
            <Text style={styles.product}>{item.product_name}</Text>
            <View style={styles.row}>
              <Text style={styles.amount}>{formatVnd(item.amount)}</Text>
              <Text style={styles.muted}>
                {item.term_months} {t('common.months')} · {formatDate(item.created_at.slice(0, 10))}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm, backgroundColor: colors.white },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.bg },
  tabOn: { backgroundColor: colors.primary },
  tabText: { color: colors.textMuted, fontSize: font.small, fontWeight: '600' },
  tabTextOn: { color: colors.white },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, marginBottom: space.md, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: font.small, color: colors.textMuted, fontWeight: '600' },
  product: { fontSize: font.body, fontWeight: '600', color: colors.text },
  amount: { fontSize: font.body, color: colors.primary, fontWeight: '700' },
  muted: { fontSize: font.tiny, color: colors.textMuted },
});
