import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ResultView } from '@/ui';

export default function ResetSuccess() {
  const { t } = useTranslation();
  return (
    <ResultView
      ok
      title={t('forgot.successTitle')}
      body={t('forgot.successBody')}
      primary={{ title: t('login.title'), onPress: () => router.replace('/login') }}
    />
  );
}
