import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator } from 'react-native';

import { useProducts } from '@/features/loans/api';
import { useLoanDraft } from '@/features/loans/draft';
import { PRODUCT_ICON } from '@/features/loans/productIcon';
import { Steps } from '@/features/loans/Steps';
import { colors } from '@/theme';
import { ListItem, Muted, Screen, SectionTitle } from '@/ui';

export default function ChooseProduct() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useProducts();
  return (
    <Screen back title={t('loan.title')} bg={colors.bg} contentStyle={{ paddingTop: 0, paddingHorizontal: 0 }}>
      <Steps step={1} />
      <Muted style={{ padding: 16, color: colors.text, fontWeight: '600' }}>{t('loan.chooseType')}</Muted>
      {isLoading && <ActivityIndicator color={colors.primary} />}
      {data?.map((p) => (
        <ListItem
          key={p.id}
          {...PRODUCT_ICON[p.icon]}
          title={i18n.language === 'en' ? p.name_en : p.name}
          onPress={() => {
            useLoanDraft.getState().reset();
            useLoanDraft.getState().set({ productId: p.id, amount: Math.max(p.min_amount, Math.min(20_000_000, p.max_amount)) });
            router.push('/loan/new');
          }}
        />
      ))}
      <SectionTitle> </SectionTitle>
    </Screen>
  );
}
