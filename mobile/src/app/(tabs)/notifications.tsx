import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, SectionList, StyleSheet, View } from 'react-native';

import type { Notification } from '@/features/loans/types';
import { useMarkRead, useNotifications } from '@/features/notifications/api';
import { formatDate, formatDateTime } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { Muted, NoticeBox, type NoticeTone, TabPage } from '@/ui';
import { Text } from '@/ui/typography';

/** Card colour per notification, as in the design's notification samples. */
function toneOf(n: Notification): NoticeTone | null {
  if (n.type === 'DUE_SOON') return 'info';
  if (n.type === 'CONTRACT_STATUS') {
    if (n.data.status === 'CANCELLED') return 'neutral';
    if (n.data.status === 'SETTLED' || n.data.status === 'ACTIVE') return 'success';
    return 'warning';
  }
  return null; // plain white card
}

export default function Notifications() {
  const { t } = useTranslation();
  const q = useNotifications();
  const mark = useMarkRead();
  const items = q.data?.items ?? [];

  const open = (n: Notification) => {
    if (!n.read_at) mark.mutate(n.id);
    const id = n.data.contract_id;
    if (!id) return;
    if (n.type === 'DUE_SOON' || n.data.status === 'ACTIVE') router.push({ pathname: '/loans/[id]', params: { id } });
    else router.push({ pathname: '/contracts/[id]', params: { id } });
  };

  // "Thông báo mới" for unread, then read ones grouped by day.
  const unread = items.filter((n) => !n.read_at);
  const byDay = new Map<string, Notification[]>();
  for (const n of items.filter((x) => x.read_at)) {
    const day = formatDate(n.created_at.slice(0, 10));
    byDay.set(day, [...(byDay.get(day) ?? []), n]);
  }
  const sections = [
    ...(unread.length ? [{ title: t('notifications.new'), data: unread }] : []),
    ...[...byDay.entries()].map(([title, data]) => ({ title, data })),
  ];

  return (
    <TabPage>
      <SectionList
        sections={sections}
        keyExtractor={(n) => n.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.lg, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
        ListEmptyComponent={q.isLoading ? undefined : <Muted style={{ textAlign: 'center', marginTop: 40 }}>{t('notifications.empty')}</Muted>}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionRow}>
            <Text style={styles.section}>{section.title}</Text>
            <View style={styles.count}>
              <Text style={styles.countText}>{section.data.length}</Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => {
          const tone = toneOf(item);
          const action = item.type === 'DUE_SOON' ? t('loans.payNow') : item.data.contract_id ? t('notifications.viewDetail') : undefined;
          const time = <Text style={styles.time}>{formatDateTime(item.created_at)}</Text>;
          return (
            <Pressable onPress={() => open(item)} style={{ marginBottom: space.md }}>
              {tone ? (
                <NoticeBox tone={tone} title={item.title} body={item.body} action={action} onAction={() => open(item)} footer={time} />
              ) : (
                <View style={styles.plain}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                  {time}
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </TabPage>
  );
}

const styles = StyleSheet.create({
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg, marginBottom: space.md },
  section: { fontSize: font.body, fontWeight: '600', color: colors.text },
  count: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  countText: { fontSize: 11, fontWeight: '600', color: colors.text },
  plain: { backgroundColor: colors.white, borderRadius: 10, padding: space.lg, gap: 6, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: font.body, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.textMuted },
  time: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
