import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { signOut } from '@/features/auth/api';
import { useKyc } from '@/features/kyc/store';
import { colors, font, space } from '@/theme';
import { BackButton, Button, H1, Muted, Screen } from '@/ui';
import { Text } from '@/ui/typography';

function Accordion({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.acc}>
      <Pressable onPress={() => setOpen((o) => !o)} style={styles.accHead} accessibilityRole="button">
        <Text style={styles.accTitle}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.text} />
      </Pressable>
      {open && <Muted style={{ marginTop: space.sm }}>{body}</Muted>}
    </View>
  );
}

/** Design: "Xac Thuc" – biometric verification intro. */
export default function KycIntro() {
  const { t } = useTranslation();
  return (
    <Screen
      footer={<Button title={t('kyc.startVerify')} onPress={() => { useKyc.getState().reset(); router.push('/selfie'); }} />}>
      <BackButton onPress={() => void signOut()} />
      <View style={{ height: space.lg }} />
      <H1>{t('kyc.bioTitle')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('kyc.bioBody')}</Muted>
      <Text style={styles.stepsTitle}>{t('kyc.stepsTitle')}</Text>
      {([
        ['happy-outline', t('kyc.stepFace')],
        ['card-outline', t('kyc.stepId')],
      ] as const).map(([icon, label]) => (
        <View key={label} style={styles.row}>
          <Ionicons name={icon} size={18} color={colors.text} />
          <Text style={styles.rowText}>{label}</Text>
        </View>
      ))}
      <View style={{ height: space.md }} />
      <Accordion title={t('kyc.whyTitle')} body={t('kyc.whyBody')} />
      <Accordion title={t('kyc.useTitle')} body={t('kyc.useBody')} />
      <Muted style={{ marginTop: space.lg }}>{t('kyc.introTips')}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepsTitle: { fontSize: font.body, color: colors.text, marginBottom: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: space.sm },
  rowText: { fontSize: 15, color: colors.textMuted, flex: 1 },
  acc: { paddingVertical: space.md },
  accHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  accTitle: { flex: 1, fontSize: font.body, color: colors.text },
});
