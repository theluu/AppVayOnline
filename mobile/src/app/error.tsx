import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ErrorPage } from '@/ui';

/** Network / generic failure page. `retry` is the route to reload. */
export default function ErrorScreen() {
  const { t } = useTranslation();
  const { retry } = useLocalSearchParams<{ retry?: string }>();
  return (
    <ErrorPage
      kind="offline"
      title={t('errors.offlineTitle')}
      body={t('errors.offlineBody')}
      action={{
        title: t('errors.reload'),
        onPress: () => (retry ? router.replace(retry as never) : router.canGoBack() ? router.back() : router.replace('/')),
      }}
    />
  );
}
