import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { authApi, signIn } from '@/features/auth/api';
import { showError } from '@/lib/errors';
import { isStrongPassword } from '@/lib/validators';
import { space } from '@/theme';
import { Button, Muted, PasswordRules, Screen, TextField } from '@/ui';

export default function SetPassword() {
  const { t } = useTranslation();
  const { token, flow } = useLocalSearchParams<{ token: string; flow: 'signup' | 'reset' }>();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [loading, setLoading] = useState(false);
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
      title={t('password.header')}
      footer={<Button title={t('common.continue')} disabled={!isStrongPassword(pw) || pw !== pw2} loading={loading} onPress={submit} />}>
      <Muted style={{ marginBottom: space.lg }}>{flow === 'signup' ? t('password.setup') : t('password.setupNew')}</Muted>
      <TextField label={t('password.password')} icon="lock-closed-outline" secure value={pw} onChangeText={setPw}
        valid={isStrongPassword(pw)} />
      <PasswordRules value={pw} />
      <TextField label={t('password.confirm')} icon="lock-closed-outline" secure value={pw2} onChangeText={setPw2}
        valid={!!pw2 && pw === pw2} error={mismatch ? t('password.mismatch') : null} />
    </Screen>
  );
}
