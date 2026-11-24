import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function ResetSuccess() {
  const { t } = useTranslation();
  return (
    <Screen footer={<Button title={t('login.title')} onPress={() => router.replace('/login')} />}>
      <Illustration icon="checkmark-circle-outline" />
      <H1>{t('forgot.successTitle')}</H1>
      <Muted>{t('forgot.successBody')}</Muted>
    </Screen>
  );
}
