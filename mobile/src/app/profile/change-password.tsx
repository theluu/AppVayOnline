import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { isStrongPassword } from '@/lib/validators';
import { space } from '@/theme';
import { Button, Muted, PasswordRules, Screen, TextField } from '@/ui';

/** Two steps as in the design: confirm the current password, then set the new one. */
export default function ChangePassword() {
  const { t } = useTranslation();
  const [step, setStep] = useState<'old' | 'new'>('old');
  const [oldPw, setOld] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const mismatch = confirm && confirm !== pw ? t('password.mismatch') : undefined;

  const submit = async () => {
    setBusy(true);
    try {
      await profileApi.changePassword(oldPw, pw);
      Alert.alert(t('profile.passwordChanged'));
      router.back();
    } catch (e) {
      showError(e);
      setStep('old');
    } finally {
      setBusy(false);
    }
  };

  if (step === 'old') {
    return (
      <Screen back title={t('profile.changePassword')}
        footer={<Button title={t('common.continue')} disabled={!oldPw} onPress={() => setStep('new')} />}>
        <Muted style={{ marginBottom: space.lg }}>{t('profile.oldPasswordHint')}</Muted>
        <TextField label={t('profile.oldPassword')} icon="lock-closed-outline" value={oldPw} onChangeText={setOld} secure valid={!!oldPw} />
      </Screen>
    );
  }
  return (
    <Screen back={() => setStep('old')} title={t('profile.changePassword')}
      footer={<Button title={t('profile.changePassword')} disabled={!isStrongPassword(pw) || pw !== confirm} loading={busy} onPress={submit} />}>
      <Muted style={{ marginBottom: space.lg }}>{t('password.setupNew')}</Muted>
      <TextField label={t('profile.newPassword')} icon="lock-closed-outline" value={pw} onChangeText={setPw} secure valid={isStrongPassword(pw)} />
      <PasswordRules value={pw} />
      <TextField label={t('password.confirm')} icon="lock-closed-outline" value={confirm} onChangeText={setConfirm} secure
        valid={!!confirm && confirm === pw} error={mismatch} />
    </Screen>
  );
}
