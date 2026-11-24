import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { profileApi } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { isEmail } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { colors } from '@/theme';
import { Button, Card, Field, Screen, TextField } from '@/ui';

export default function ProfileInfo() {
  const { t } = useTranslation();
  const u = useAuth((s) => s.user);
  const [email, setEmail] = useState(u?.email ?? '');
  const [address, setAddress] = useState(u?.address ?? '');
  const [busy, setBusy] = useState(false);
  const emailErr = email && !isEmail(email) ? t('signup.emailInvalid') : undefined;
  const dirty = email !== (u?.email ?? '') || address !== (u?.address ?? '');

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
      footer={<Button title={t('common.save')} disabled={!dirty || !!emailErr} loading={busy} onPress={save} />}>
      <Card>
        <Field label={t('profile.customerCode')} value={u?.customer_code} />
        <Field label={t('kyc.fullName')} value={u?.full_name} />
        <Field label={t('loan.dob')} value={u?.dob ? formatDate(u.dob) : null} />
        <Field label={t('kyc.gender')} value={u?.gender} />
        <Field label={t('kyc.idNumber')} value={u?.id_number} />
        <Field label={t('kyc.issuePlace')} value={u?.id_issue_place} />
        <Field label={t('kyc.hometown')} value={u?.hometown} />
        <Field label={t('profile.phone')} value={u?.phone} />
      </Card>
      <TextField label={t('profile.email')} value={email} onChangeText={setEmail} error={emailErr} keyboardType="email-address" autoCapitalize="none" />
      <TextField label={t('profile.address')} value={address} onChangeText={setAddress} />
    </Screen>
  );
}
