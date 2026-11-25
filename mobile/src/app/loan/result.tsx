import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ResultView } from '@/ui';

export default function LoanResult() {
  const { t } = useTranslation();
  const { id, code } = useLocalSearchParams<{ id: string; code: string }>();
  return (
    <ResultView
      ok
      title={t('loan.resultTitle')}
      body={t('loan.resultBody', { code })}
      primary={{ title: t('loan.signNow'), onPress: () => router.replace({ pathname: '/contracts/[id]', params: { id } }) }}
      secondary={{ title: t('common.exit'), onPress: () => router.dismissTo('/') }}
    />
  );
}
