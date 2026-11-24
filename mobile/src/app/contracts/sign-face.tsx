import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, View } from 'react-native';

import { useSigning } from '@/features/contracts/signing';
import { capturePhoto, type Photo } from '@/lib/camera';
import { showError } from '@/lib/errors';
import { colors, space } from '@/theme';
import { Button, H1, Illustration, Muted, Screen } from '@/ui';

export default function SignFace() {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<Photo | null>(null);

  const take = async () => {
    try {
      const p = await capturePhoto({ front: true, base64: true });
      if (p?.base64) setPhoto(p);
    } catch (e) {
      showError((e as Error).message === 'camera-denied' ? new Error(t('kyc.cameraDenied')) : e);
    }
  };

  return (
    <Screen
      back
      title={t('contracts.sign')}
      footer={
        photo ? (
          <View style={{ gap: 12 }}>
            <Button
              title={t('common.continue')}
              onPress={() => {
                useSigning.getState().set({ faceB64: photo.base64 ?? null });
                router.push('/contracts/sign-draw');
              }}
            />
            <Button title={t('kyc.retake')} variant="outline" onPress={take} />
          </View>
        ) : (
          <Button title={t('kyc.takePhoto')} onPress={take} testID="take-face" />
        )
      }>
      <H1>{t('contracts.faceTitle')}</H1>
      <Muted>{t('contracts.faceBody')}</Muted>
      {photo ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : <Illustration icon="scan-circle-outline" />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { width: 220, height: 220, borderRadius: 110, alignSelf: 'center', marginVertical: space.xl, backgroundColor: colors.bg },
});
