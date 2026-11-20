import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { PhotoBox } from '@/features/kyc/PhotoBox';
import { useKyc } from '@/features/kyc/store';
import { capturePhoto } from '@/lib/camera';
import { space } from '@/theme';
import { Button, Muted, Screen, SectionTitle } from '@/ui';

export default function IdCard() {
  const { t } = useTranslation();
  const { front, back, set } = useKyc();
  const take = (side: 'front' | 'back') => async () => {
    try {
      const p = await capturePhoto();
      if (p) set({ [side]: p });
    } catch {
      Alert.alert(t('kyc.idTitle'), t('kyc.cameraDenied'));
    }
  };
  return (
    <Screen
      back
      title={t('kyc.idTitle')}
      footer={<Button title={t('common.continue')} disabled={!front || !back} onPress={() => router.replace('/processing')} />}>
      <Muted style={{ marginBottom: space.md }}>{t('kyc.idBody')}</Muted>
      <SectionTitle>{t('kyc.front').toUpperCase()}</SectionTitle>
      <PhotoBox photo={front} label={t('kyc.front')} onPress={take('front')} />
      <SectionTitle>{t('kyc.back').toUpperCase()}</SectionTitle>
      <PhotoBox photo={back} label={t('kyc.back')} onPress={take('back')} />
    </Screen>
  );
}
