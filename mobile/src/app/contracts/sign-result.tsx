import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function SignResult() {
  const { t } = useTranslation();
  const { code } = useLocalSearchParams<{ code: string }>();
  return (
    <Screen
      footer={
        <View style={{ gap: 12 }}>
          <Button title={t('contracts.title')} onPress={() => router.replace('/contracts')} />
          <Button title={t('common.home')} variant="outline" onPress={() => router.dismissTo('/')} />
        </View>
      }>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Illustration icon="document-text-outline" />
        <H1>{t('contracts.successTitle')}</H1>
        <Muted style={{ textAlign: 'center' }}>{t('contracts.successBody', { code })}</Muted>
      </View>
    </Screen>
  );
}
