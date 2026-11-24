import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useContracts } from '@/features/contracts/api';
import { useAuth } from '@/stores/auth';
import { colors, font, radius, space } from '@/theme';
import { ListItem, SectionTitle } from '@/ui';

export default function Home() {
  const { t } = useTranslation();
  const user = useAuth((s) => s.user);
  const contracts = useContracts();
  const unsigned = contracts.data?.counts.UNSIGNED ?? 0;
  const initials = (user?.full_name ?? user?.phone ?? '?').split(' ').pop()?.charAt(0) ?? '?';

  return (
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.full_name ?? user?.phone}</Text>
            <Text style={styles.code}>{user?.customer_code}</Text>
          </View>
          <Pressable style={styles.qr} onPress={() => router.push('/qr')} accessibilityLabel="qr">
            <Ionicons name="qr-code-outline" size={22} color={colors.white} />
          </Pressable>
        </View>
      </SafeAreaView>
      <ScrollView
        style={styles.body}
        contentContainerStyle={{ padding: space.lg }}
        refreshControl={<RefreshControl refreshing={contracts.isRefetching} onRefresh={() => void contracts.refetch()} />}>
        <SectionTitle>{t('home.news')}</SectionTitle>
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>{t('home.bannerTitle')}</Text>
          <Text style={styles.bannerSub}>{t('home.bannerSub')}</Text>
          <Text style={styles.bannerBody}>{t('home.bannerBody')}</Text>
        </View>
        <SectionTitle>{t('home.services')}</SectionTitle>
        <ListItem icon="cash-outline" tint="red" title={t('home.register')} onPress={() => router.push('/loan')} />
        <ListItem icon="create-outline" tint="blue" title={t('home.sign')} badge={unsigned} onPress={() => router.push('/contracts')} />
        <ListItem icon="wallet-outline" tint="orange" title={t('home.loans')} onPress={() => router.push('/loans')} />
        <SectionTitle>{t('home.support')}</SectionTitle>
        <ListItem icon="chatbubbles-outline" tint="green" title={t('home.faq')} onPress={() => router.push('/profile/contact')} />
        <ListItem icon="call-outline" tint="teal" title={t('home.contact')} onPress={() => router.push('/profile/contact')} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: colors.primary },
  name: { color: colors.white, fontSize: font.h3, fontWeight: '700' },
  code: { color: colors.white, opacity: 0.85, fontSize: font.small },
  qr: {
    width: 44, height: 44, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, backgroundColor: colors.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  banner: { backgroundColor: '#F7A23B', borderRadius: radius.lg, padding: space.xl, alignItems: 'flex-end' },
  bannerTitle: { color: colors.white, fontSize: 26, fontWeight: '800' },
  bannerSub: { color: colors.white, fontSize: 24 },
  bannerBody: { color: colors.white, fontSize: font.tiny, marginTop: space.sm, textAlign: 'right' },
});
