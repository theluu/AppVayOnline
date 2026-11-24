import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, SectionList, StyleSheet } from 'react-native';

import { useContracts } from '@/features/contracts/api';
import type { Contract, ContractStatus } from '@/features/loans/types';
import { formatDate } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { ChipTabs, Muted, Screen, StatusBadge } from '@/ui';
import { Text } from '@/ui/typography';

const FILTERS = ['ALL', 'UNSIGNED', 'PENDING_APPROVAL', 'CANCELLED'] as const;
const GROUP_ORDER: ContractStatus[] = ['UNSIGNED', 'PENDING_APPROVAL', 'ACTIVE', 'SETTLED', 'CANCELLED'];

export default function ContractList() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const q = useContracts(filter === 'ALL' ? undefined : filter);
  const counts = q.data?.counts ?? {};
  const items = q.data?.items ?? [];
  // Design: the "all" tab groups contracts under a status heading.
  const sections = GROUP_ORDER.map((s) => ({ key: s, title: t(`status.${s}`), data: items.filter((c) => c.status === s) }))
    .filter((s) => s.data.length > 0);

  return (
    <Screen back title={t('contracts.title')} bg={colors.bg} scroll={false} contentStyle={{ padding: 0 }}>
      <ChipTabs
        tabs={FILTERS.map((f) => ({ key: f, label: t(`status.${f}`), count: counts[f] ?? 0 }))}
        value={filter}
        onChange={setFilter}
      />
      <SectionList<Contract>
        sections={sections}
        keyExtractor={(c) => c.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.lg, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
        ListEmptyComponent={q.isLoading ? undefined : <Muted style={{ textAlign: 'center', marginTop: 40 }}>{t('common.empty')}</Muted>}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title.toUpperCase()}</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push({ pathname: '/contracts/[id]', params: { id: item.id } })}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.date}>{formatDate(item.created_at.slice(0, 10))}</Text>
            <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: font.tiny, fontWeight: '600', color: colors.text, marginTop: space.xl, marginBottom: space.md },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg, marginBottom: space.md, gap: 6 },
  code: { fontSize: 17, color: colors.text },
  date: { fontSize: font.body, color: colors.textMuted, marginBottom: 4 },
});
