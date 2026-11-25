import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useKyc } from '@/features/kyc/store';
import { type Profile, useAuth } from '@/stores/auth';
import { ResultView } from '@/ui';

export default function KycSuccess() {
  const { t } = useTranslation();
  const { profile } = useLocalSearchParams<{ profile: string }>();
  const finish = async () => {
    useKyc.getState().reset();
    // Cập nhật user ACTIVE → stage chuyển sang 'app'.
    await useAuth.getState().setUser(JSON.parse(profile) as Profile);
  };
  return (
    <ResultView
      ok
      title={t('kyc.successTitle')}
      body={t('kyc.successBody')}
      primary={{ title: t('common.continue'), onPress: () => void finish() }}
    />
  );
}
