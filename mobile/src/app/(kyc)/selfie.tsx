import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { PhotoBox } from '@/features/kyc/PhotoBox';
import { useKyc } from '@/features/kyc/store';
import { capturePhoto } from '@/lib/camera';
import { space } from '@/theme';
import { Button, Muted, Screen } from '@/ui';

export default function Selfie() {
  const { t } = useTranslation();
  const { selfie, set } = useKyc();
  const take = async () => {
    try {
      const p = await capturePhoto({ front: true });
      if (p) set({ selfie: p });
    } catch {
      Alert.alert(t('kyc.selfieTitle'), t('kyc.cameraDenied'));
    }
  };
  return (
    <Screen
      back
      title={t('kyc.selfieTitle')}
      footer={
        selfie ? (
          <>
            <Button title={t('common.continue')} onPress={() => router.push('/id-card')} />
            <Button variant="link" title={t('kyc.retake')} onPress={take} />
          </>
        ) : (
          <Button title={t('kyc.takePhoto')} onPress={take} />
        )
      }>
      <Muted style={{ textAlign: 'center', marginBottom: space.xl }}>{t('kyc.selfieBody')}</Muted>
      <PhotoBox round photo={selfie} label={t('kyc.takePhoto')} onPress={take} />
    </Screen>
  );
}
