import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ErrorPage } from '@/ui';

/**
 * Failure page. With no message, or the network error message, it is the design's "Connection Lost" page;
 * otherwise it shows the given message.
 */
export default function ErrorScreen() {
  const { t } = useTranslation();
  const { message, retry } = useLocalSearchParams<{ message?: string; retry?: string }>();
  const offline = !message || message === t('errors.NETWORK_ERROR');
  return (
    <ErrorPage
      kind={offline ? 'offline' : 'notFound'}
      title={offline ? t('errors.offlineTitle') : t('common.errorTitle')}
      body={offline ? t('errors.offlineBody') : message}
      action={{
        title: offline ? t('errors.reload') : t('common.retry'),
        onPress: () => (retry ? router.replace(retry as never) : router.canGoBack() ? router.back() : router.replace('/')),
      }}
    />
  );
}
