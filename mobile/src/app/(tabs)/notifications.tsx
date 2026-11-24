import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMarkRead, useNotifications } from '@/features/notifications/api';
import type { Notification } from '@/features/loans/types';
import { formatDate } from '@/lib/format';
import { colors, font, radius, space } from '@/theme';
import { Muted } from '@/ui';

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('notifications.title')}</Text>
        <Pressable onPress={() => mark.mutate(undefined)} disabled={!items.some((n) => !n.read_at)}>
          <Text style={styles.readAll}>{t('notifications.readAll')}</Text>
        </Pressable>
      </View>
      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: space.lg, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
        ListEmptyComponent={q.isLoading ? undefined : <Muted style={{ textAlign: 'center', marginTop: 40 }}>{t('notifications.empty')}</Muted>}
        renderItem={({ item }) => (
          <Pressable onPress={() => open(item)} style={[styles.item, !item.read_at && styles.unread]}>
            {!item.read_at && <View style={styles.dot} />}
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.date}>{formatDate(item.created_at.slice(0, 10))}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, height: 56,
    backgroundColor: colors.white,
  },
  title: { fontSize: font.h3, fontWeight: '700', color: colors.text },
  readAll: { color: colors.primary, fontWeight: '600' },
  item: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, marginBottom: space.md },
  unread: { borderLeftWidth: 3, borderLeftColor: colors.primary },
  dot: { position: 'absolute', top: 14, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  itemTitle: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: 4, paddingRight: 16 },
  body: { fontSize: font.small, color: colors.textMuted, lineHeight: 20 },
  date: { fontSize: font.tiny, color: colors.textMuted, marginTop: space.sm },
});
