import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { authApi, signIn } from '@/features/auth/api';
import { showError } from '@/lib/errors';
import { isStrongPassword } from '@/lib/validators';
import { space } from '@/theme';
import { Button, H1, Muted, Screen, TextField } from '@/ui';

export default function SetPassword() {
  const { t } = useTranslation();
  const { token, flow } = useLocalSearchParams<{ token: string; flow: 'signup' | 'reset' }>();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [loading, setLoading] = useState(false);
  const weak = pw.length > 0 && !isStrongPassword(pw);
  const mismatch = pw2.length > 0 && pw !== pw2;

  const submit = async () => {
    setLoading(true);
    try {
      if (flow === 'signup') {
        await signIn(await authApi.signupComplete(token, pw));
        // Stage chuyển sang 'kyc' → router tự điều hướng.
      } else {
        await authApi.resetPassword(token, pw);
        router.replace('/reset-success');
      }
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      back
      title=""
      footer={<Button title={t('common.continue')} disabled={!isStrongPassword(pw) || pw !== pw2} loading={loading} onPress={submit} />}>
      <H1>{flow === 'signup' ? t('password.title') : t('forgot.newTitle')}</H1>
      <Muted style={{ marginBottom: space.xl }}>{t('password.subtitle')}</Muted>
      <TextField label={t('password.password')} icon="lock-closed-outline" secure value={pw} onChangeText={setPw}
        error={weak ? t('password.weak') : null} />
      <TextField label={t('password.confirm')} icon="lock-closed-outline" secure value={pw2} onChangeText={setPw2}
        error={mismatch ? t('password.mismatch') : null} />
    </Screen>
  );
}
