import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { kycApi } from '@/features/kyc/api';
import { useKyc } from '@/features/kyc/store';
import { errorMessage } from '@/lib/errors';
import { colors, font, space } from '@/theme';
import { Illustration } from '@/ui';
import { Text } from '@/ui/typography';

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
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>{t('kyc.processing')}</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Illustration image="verifying" height={290} />
      </View>
      <View style={styles.steps}>
        {[t('kyc.stepPersonal'), t('kyc.stepFaceData'), t('kyc.stepIdData')].map((label) => (
          <View key={label} style={styles.step}>
            <ActivityIndicator size="small" color={colors.text} />
            <Text style={styles.stepText}>{label}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white, padding: space.lg },
  title: { fontSize: 30, lineHeight: 42, fontWeight: '600', color: colors.text, marginTop: space.lg },
  steps: { alignItems: 'center', gap: space.md, marginBottom: space.xl },
  step: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepText: { fontSize: font.body, color: colors.text },
});
