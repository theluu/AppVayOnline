import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { useContracts } from '@/features/contracts/api';
import { colors, font, radius, space } from '@/theme';
import { ListItem, SectionTitle, TabPage } from '@/ui';

export default function Home() {
  const { t } = useTranslation();
  const contracts = useContracts();
  const unsigned = contracts.data?.counts.UNSIGNED ?? 0;

  return (
    <TabPage>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: space.lg }}
        refreshControl={<RefreshControl refreshing={contracts.isRefetching} onRefresh={() => void contracts.refetch()} />}>
        <SectionTitle>{t('home.news')}</SectionTitle>
        <View style={styles.banner}>
          <View pointerEvents="none" style={styles.bannerDeco} />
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
    </TabPage>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#F7A23B', borderRadius: radius.md, padding: space.lg, paddingVertical: space.xl, alignItems: 'flex-end',
    overflow: 'hidden',
  },
  bannerDeco: { position: 'absolute', left: -30, top: -50, width: 140, height: 140, borderRadius: 70, backgroundColor: '#F88F3A' },
  bannerTitle: { color: colors.white, fontSize: 24, fontWeight: '800' },
  bannerSub: { color: colors.white, fontSize: 24, fontWeight: '300' },
  bannerBody: { color: colors.white, fontSize: font.tiny, marginTop: space.sm, textAlign: 'right' },
});
