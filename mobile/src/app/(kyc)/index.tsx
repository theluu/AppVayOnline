import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/typography';

import { signOut } from '@/features/auth/api';
import { useKyc } from '@/features/kyc/store';
import { colors, font, space } from '@/theme';
import { Button, H1, Illustration, Muted, Notice, Screen } from '@/ui';

export default function KycIntro() {
  const { t } = useTranslation();
  return (
    <Screen
      back={() => signOut()}
      title={t('kyc.introTitle')}
      footer={<Button title={t('kyc.start')} onPress={() => { useKyc.getState().reset(); router.push('/selfie'); }} />}>
      <Illustration icon="scan-outline" />
      <H1>{t('kyc.introTitle')}</H1>
      <Muted style={{ marginBottom: space.lg }}>{t('kyc.introBody')}</Muted>
      {[
        ['happy-outline', t('kyc.introFace')],
        ['card-outline', t('kyc.introId')],
      ].map(([icon, label]) => (
        <View key={label} style={styles.row}>
          <Ionicons name={icon as any} size={22} color={colors.primary} />
          <Text style={styles.rowText}>{label}</Text>
        </View>
      ))}
      <Notice>
        <Text style={{ color: colors.text }}>{t('kyc.introTips')}</Text>
      </Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: space.md },
  rowText: { fontSize: font.body, color: colors.text, flex: 1 },
});
