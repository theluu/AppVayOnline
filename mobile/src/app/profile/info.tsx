import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { profileApi } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { isEmail } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { colors, font, space } from '@/theme';
import { Button, InfoCard, InfoField, InfoPair, Screen, TextField } from '@/ui';
import { Text } from '@/ui/typography';

/** Corner brackets around the QR (design: Profile : Info). */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.frame}>
      {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
        <View key={k} style={[styles.corner, styles[k]]} />
      ))}
      {children}
    </View>
  );
}

export default function ProfileInfo() {
  const { t } = useTranslation();
  const u = useAuth((s) => s.user);
  const [email, setEmail] = useState(u?.email ?? '');
  const [address, setAddress] = useState(u?.address ?? '');
  const [busy, setBusy] = useState(false);
  const emailErr = email && !isEmail(email) ? t('signup.emailInvalid') : undefined;
  const dirty = email !== (u?.email ?? '') || address !== (u?.address ?? '');
  const name = u?.full_name ?? u?.phone ?? '';

  const save = async () => {
    setBusy(true);
    try {
      await profileApi.patch({ email: email || undefined, address: address || undefined });
      router.back();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      back
      title={t('profile.info')}
      bg={colors.bg}
      contentStyle={{ padding: 0, paddingBottom: space.lg }}
      footer={dirty ? <Button title={t('common.save')} disabled={!!emailErr} loading={busy} onPress={save} /> : undefined}>
      <View style={styles.head}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.code}>{u?.customer_code}</Text>
      </View>
      <Frame>
        <View style={styles.qrCard}>{!!u?.customer_code && <QRCode value={u.customer_code} size={130} />}</View>
      </Frame>

      <InfoCard title={t('profile.idCard')}>
        <InfoField label={t('kyc.fullName')} value={u?.full_name} />
        <InfoPair>
          <InfoField half label={t('loan.dob')} value={u?.dob ? formatDate(u.dob) : null} />
          <InfoField half label={t('kyc.gender')} value={u?.gender} />
        </InfoPair>
        <InfoField label={t('kyc.idNumber')} value={u?.id_number} />
        <InfoField label={t('kyc.hometown')} value={u?.hometown} />
        <InfoField label={t('profile.issueDate')} value={u?.id_issue_date ? formatDate(u.id_issue_date) : null} />
        <InfoField label={t('kyc.issuePlace')} value={u?.id_issue_place} />
      </InfoCard>

      <InfoCard title={t('profile.contactInfo')}>
        <InfoField label={t('profile.phone')} value={u?.phone} />
        <TextField label={t('profile.email')} value={email} onChangeText={setEmail} error={emailErr}
          keyboardType="email-address" autoCapitalize="none" />
        <TextField label={t('profile.address')} value={address} onChangeText={setAddress} />
      </InfoCard>
    </Screen>
  );
}

const C = 26;
const styles = StyleSheet.create({
  head: { alignItems: 'center', paddingTop: space.lg },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#F06C62', alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.white, marginBottom: space.sm,
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 18 },
  name: { fontSize: font.body, fontWeight: '600', color: colors.text },
  code: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  frame: { alignSelf: 'center', marginTop: space.lg, padding: 18 },
  corner: { position: 'absolute', width: C, height: C, borderColor: '#B7BCC8' },
  tl: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 10 },
  tr: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 10 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 10 },
  br: { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 10 },
  qrCard: { backgroundColor: colors.white, borderRadius: 16, padding: 18 },
});
