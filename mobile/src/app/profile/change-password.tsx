import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { profileApi } from '@/features/profile/api';
import { showError } from '@/lib/errors';
import { isStrongPassword } from '@/lib/validators';
import { Button, Muted, Screen, TextField } from '@/ui';

export default function ChangePassword() {
  const { t } = useTranslation();
  const [oldPw, setOld] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const weak = pw && !isStrongPassword(pw) ? t('password.weak') : undefined;
  const mismatch = confirm && confirm !== pw ? t('password.mismatch') : undefined;
  const valid = !!oldPw && isStrongPassword(pw) && pw === confirm;

  const submit = async () => {
    setBusy(true);
    try {
      await profileApi.changePassword(oldPw, pw);
      Alert.alert(t('profile.passwordChanged'));
      router.back();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen back title={t('profile.changePassword')} footer={<Button title={t('common.save')} disabled={!valid} loading={busy} onPress={submit} />}>
      <Muted style={{ marginBottom: 16 }}>{t('password.subtitle')}</Muted>
      <TextField label={t('profile.oldPassword')} value={oldPw} onChangeText={setOld} secure />
      <TextField label={t('profile.newPassword')} value={pw} onChangeText={setPw} secure error={weak} />
      <TextField label={t('password.confirm')} value={confirm} onChangeText={setConfirm} secure error={mismatch} />
    </Screen>
  );
}
