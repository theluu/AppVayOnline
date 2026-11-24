import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { kycApi } from '@/features/kyc/api';
import { useKyc } from '@/features/kyc/store';
import { errorMessage } from '@/lib/errors';
import { colors, space } from '@/theme';
import { H1, Illustration, Muted, Screen } from '@/ui';

export default function Processing() {
  const { t } = useTranslation();
  useEffect(() => {
    const { front, back, selfie, set } = useKyc.getState();
    if (!front || !back || !selfie) {
      router.replace('/selfie');
      return;
    }
    kycApi
      .submit(front, back, selfie)
      .then((r) => {
        set({ kycId: r.id, extracted: r.extracted });
        router.replace('/review');
      })
      .catch((e) => {
        router.replace({ pathname: '/error', params: { message: errorMessage(e), retry: '/selfie' } });
      });
  }, []);
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Illustration icon="hourglass-outline" />
        <H1>{t('kyc.processing')}</H1>
        <Muted style={{ marginBottom: space.xl }}>{t('kyc.processingBody')}</Muted>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    </Screen>
  );
}
