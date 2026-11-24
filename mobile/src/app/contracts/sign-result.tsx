import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ResultView } from '@/ui';

export default function SignResult() {
  const { t } = useTranslation();
  const { code } = useLocalSearchParams<{ code: string }>();
  return (
    <ResultView
      ok
      title={t('contracts.successTitle')}
      body={t('contracts.successBody', { code })}
      primary={{ title: t('contracts.title'), onPress: () => router.replace('/contracts') }}
      secondary={{ title: t('common.exit'), onPress: () => router.dismissTo('/') }}
    />
  );
}
