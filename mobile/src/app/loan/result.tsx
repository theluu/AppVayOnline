import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function LoanResult() {
  const { t } = useTranslation();
  const { id, code } = useLocalSearchParams<{ id: string; code: string }>();
  return (
    <Screen
      footer={
        <View style={{ gap: 12 }}>
          <Button title={t('loan.signNow')} onPress={() => router.replace({ pathname: '/contracts/[id]', params: { id } })} />
          <Button title={t('common.home')} variant="outline" onPress={() => router.dismissTo('/')} />
        </View>
      }>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Illustration icon="checkmark-done" />
        <H1>{t('loan.resultTitle')}</H1>
        <Muted style={{ textAlign: 'center' }}>{t('loan.resultBody', { code })}</Muted>
      </View>
    </Screen>
  );
}
