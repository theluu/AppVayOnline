import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { useProducts } from '@/features/loans/api';
import { useLoanDraft } from '@/features/loans/draft';
import { PRODUCT_ICON } from '@/features/loans/productIcon';
import { Steps } from '@/features/loans/Steps';
import { colors, font, space } from '@/theme';
import { ListItem, Screen } from '@/ui';
import { Text } from '@/ui/typography';

export default function ChooseProduct() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useProducts();
  return (
    <Screen back title={t('loan.title')} bg={colors.bg} contentStyle={{ paddingTop: 0, paddingHorizontal: 0 }}>
      <Steps step={1} />
      <Text style={styles.heading}>{t('loan.chooseType')}</Text>
      {isLoading && <ActivityIndicator color={colors.primary} />}
      {data?.map((p) => (
        <ListItem
          key={p.id}
          flat
          {...PRODUCT_ICON[p.icon]}
          title={i18n.language === 'en' ? p.name_en : p.name}
          onPress={() => {
            useLoanDraft.getState().reset();
            useLoanDraft.getState().set({ productId: p.id, amount: Math.max(p.min_amount, Math.min(20_000_000, p.max_amount)) });
            router.push('/loan/new');
          }}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: font.body, fontWeight: '600', color: colors.text, backgroundColor: colors.white, padding: space.lg,
    paddingVertical: 22, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
});
