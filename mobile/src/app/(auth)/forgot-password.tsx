import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { authApi } from '@/features/auth/api';
import { showError } from '@/lib/errors';
import { isPhone } from '@/lib/validators';
import { useAuth } from '@/stores/auth';
import { space } from '@/theme';
import { Button, H1, Muted, Screen, TextField } from '@/ui';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState(useAuth.getState().rememberedPhone ?? '');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try {
      const { challenge_id } = await authApi.forgotPassword(phone);
      router.push({ pathname: '/otp', params: { challengeId: challenge_id, phone, flow: 'reset' } });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen back title="" footer={<Button title={t('common.continue')} disabled={!isPhone(phone)} loading={loading} onPress={submit} />}>
      <H1>{t('forgot.title')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('forgot.subtitle')}</Muted>
      <TextField label={t('signup.phone')} icon="phone-portrait-outline" keyboardType="number-pad" maxLength={10}
        value={phone} onChangeText={setPhone} />
    </Screen>
  );
}
