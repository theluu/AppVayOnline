import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useKyc } from '@/features/kyc/store';
import { type Profile, useAuth } from '@/stores/auth';
import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function KycSuccess() {
  const { t } = useTranslation();
  const { profile } = useLocalSearchParams<{ profile: string }>();
  const finish = async () => {
    useKyc.getState().reset();
    // Cập nhật user ACTIVE → stage chuyển sang 'app'.
    await useAuth.getState().setUser(JSON.parse(profile) as Profile);
  };
  return (
    <Screen footer={<Button title={t('common.continue')} onPress={finish} />}>
      <Illustration icon="checkmark-done-circle-outline" />
      <H1>{t('kyc.successTitle')}</H1>
      <Muted>{t('kyc.successBody')}</Muted>
    </Screen>
  );
}
