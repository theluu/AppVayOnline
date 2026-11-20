import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function ErrorScreen() {
  const { t } = useTranslation();
  const { message, retry } = useLocalSearchParams<{ message?: string; retry?: string }>();
  return (
    <Screen
      footer={
        <Button
          title={retry ? t('common.retry') : t('common.close')}
          onPress={() => (retry ? router.replace(retry as any) : router.back())}
        />
      }>
      <Illustration icon="alert-circle-outline" />
      <H1>{t('common.errorTitle')}</H1>
      <Muted>{message ?? t('errors.generic')}</Muted>
    </Screen>
  );
}
