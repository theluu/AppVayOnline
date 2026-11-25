import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ErrorPage } from '@/ui';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <ErrorPage
      kind="notFound"
      title={t('errors.notFoundTitle')}
      body={t('errors.notFoundBody')}
      action={{ title: t('errors.backHome'), onPress: () => router.replace('/') }}
    />
  );
}
